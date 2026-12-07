import assert from 'node:assert/strict';
import { test } from 'node:test';

import { ApiError, createClient, createHref, unwrap } from '../dist/client.js';
import { api, chatId, chats, fakeFetch, jsonResponse } from './fixtures.mjs';

const flow = { id: 'f1', name: 'Welcome' };

test('a call sends the path, query, headers and body it is given', async () => {
  const { fetch, requests } = fakeFetch(jsonResponse(200, flow));
  const http = createClient({
    baseUrl: 'https://api.example.com/api/',
    fetch,
    headers: () => ({ 'x-language': 'en', 'x-tenant-id': 'own' }),
  });

  const result = await http.post('/flows/:flow/publish', {
    params: { flow: 'a/b?c' },
    query: { tag: ['x', 'y'], page: 2, empty: '', none: undefined },
    headers: { 'x-tenant-id': 't1', 'x-skip': undefined },
    body: { note: 'hi' },
  });

  assert.deepEqual(result, { ok: true, status: 200, data: flow });

  const [request] = requests;

  assert.equal(
    request.url,
    'https://api.example.com/api/flows/a%2Fb%3Fc/publish?tag=x&tag=y&page=2',
  );
  assert.equal(request.method, 'POST');
  assert.equal(request.body, '{"note":"hi"}');
  assert.equal(request.headers.get('content-type'), 'application/json');
  assert.equal(request.headers.get('accept'), 'application/json');
  assert.equal(request.headers.get('x-language'), 'en');
  // The call's own header wins over the client's.
  assert.equal(request.headers.get('x-tenant-id'), 't1');
  assert.equal(request.headers.has('x-skip'), false);
});

test('a missing param or an object in the query is a TypeError, and nothing is sent', async () => {
  const { fetch, requests } = fakeFetch();
  const http = createClient({ baseUrl: '/api', fetch });

  await assert.rejects(http.delete('/flows/:flow', { params: {} }), /param "flow" is missing/);
  await assert.rejects(http.get('/flows', { query: { filter: { a: 1 } } }), /a query is flat/);
  assert.equal(requests.length, 0);
});

test('without the contract, a JSON error is refused and anything else unexpected', async () => {
  const { fetch } = fakeFetch(
    jsonResponse(409, { code: 'conflict' }, { 'x-request-id': 'r1' }),
    new Response('<html>Bad gateway</html>', {
      status: 502,
      headers: { 'content-type': 'text/html' },
    }),
  );
  const http = createClient({ baseUrl: '/api', fetch });

  assert.deepEqual(await http.post('/flows/:flow/publish', { params: { flow: 'f1' } }), {
    ok: false,
    kind: 'refused',
    status: 409,
    error: { code: 'conflict' },
    requestId: 'r1',
  });
  assert.deepEqual(await http.get('/health'), {
    ok: false,
    kind: 'unexpected',
    status: 502,
    error: '<html>Bad gateway</html>',
  });
});

test('nothing is undefined, a file is a Blob, and FormData goes as it is', async () => {
  const form = new FormData();
  form.set('file', new Blob(['a,b']), 'people.csv');

  const { fetch, requests } = fakeFetch(
    new Response(null, { status: 204 }),
    new Response('RIFF', { status: 200, headers: { 'content-type': 'audio/wav' } }),
    jsonResponse(201, flow),
  );
  const http = createClient({ baseUrl: '/api', fetch });

  assert.deepEqual(await http.delete('/flows/:flow', { params: { flow: 'f1' } }), {
    ok: true,
    status: 204,
    data: undefined,
  });

  const recording = await http.get('/flows/:flow/recording', { params: { flow: 'f1' } });

  assert.ok(recording.data instanceof Blob);
  assert.equal(await recording.data.text(), 'RIFF');

  await http.post('/flows/import', { body: form });
  assert.equal(requests[2].body, form);
  // fetch sets the multipart boundary itself.
  assert.equal(requests[2].headers.has('content-type'), false);
});

test('a network error is a result; a call stopped by its signal rejects', async () => {
  const stopped = new AbortController();
  stopped.abort();

  const { fetch } = fakeFetch(
    new TypeError('fetch failed'),
    new DOMException('The operation was aborted', 'AbortError'),
  );
  const http = createClient({ baseUrl: '/api', fetch });

  assert.deepEqual(await http.get('/health'), {
    ok: false,
    kind: 'network',
    message: 'fetch failed',
  });
  await assert.rejects(http.get('/health', { signal: stopped.signal }), { name: 'AbortError' });
});

test('a checking client refuses a request its schemas refuse, before sending it', async () => {
  const { fetch, requests } = fakeFetch();
  const http = createClient({ baseUrl: '/api', fetch, validate: api });

  const badBody = await http.post('/flows/:flow/publish', {
    params: { flow: 'f1' },
    headers: { 'x-tenant-id': 't1' },
    body: { note: 'far too long a note' },
  });

  assert.equal(badBody.kind, 'invalid');
  assert.equal(badBody.part, 'body');
  assert.deepEqual(badBody.issues[0].path, ['note']);

  const badHeader = await http.post('/flows/:flow/publish', { params: { flow: 'f1' }, body: {} });

  assert.equal(badHeader.part, 'headers');

  const badParam = await http.delete('/flows/:flow', { params: { flow: 'not-a-uuid' } });

  assert.equal(badParam.part, 'params');
  assert.equal(requests.length, 0);
  await assert.rejects(http.get('/nowhere'), /isn't an operation of the contract/);
});

test('a checking client reads responses by their status: its schema, or unexpected', async () => {
  const { fetch } = fakeFetch(
    jsonResponse(200, [{ ...flow, secret: 'x' }]),
    jsonResponse(200, [{ id: 1 }]),
    jsonResponse(418, { code: 'teapot' }),
    jsonResponse(404, { code: 'missing' }),
  );
  const http = createClient({ baseUrl: '/api', fetch, validate: api });

  // What the schema doesn't name is dropped.
  assert.deepEqual(await http.get('/flows'), { ok: true, status: 200, data: [flow] });

  const broken = await http.get('/flows');

  assert.equal(broken.kind, 'invalid');
  assert.equal(broken.part, 'response');
  assert.equal(broken.status, 200);

  const teapot = await http.get('/flows');

  assert.deepEqual(teapot, {
    ok: false,
    kind: 'unexpected',
    status: 418,
    error: { code: 'teapot' },
  });
  assert.deepEqual(await http.get('/flows'), {
    ok: false,
    kind: 'refused',
    status: 404,
    error: { code: 'missing' },
  });
});

test('onFailure sees each failure, and what it throws replaces the result', async () => {
  const seen = [];
  const { fetch } = fakeFetch(
    jsonResponse(400, { code: 'bad' }),
    jsonResponse(401, { code: 'out' }),
  );
  const http = createClient({
    baseUrl: '/api',
    fetch,
    onFailure: (failure) => {
      seen.push(failure.status);

      if (failure.status === 401) {
        throw new Error('to the sign-in page');
      }
    },
  });

  assert.equal((await http.get('/health')).status, 400);
  await assert.rejects(http.get('/health'), /to the sign-in page/);
  assert.deepEqual(seen, [400, 401]);
});

test('unwrap gives the data, or throws an ApiError carrying the failure', async () => {
  assert.deepEqual(unwrap({ ok: true, status: 200, data: flow }), flow);

  const failure = { ok: false, kind: 'refused', status: 404, error: { code: 'missing' } };
  const error = captured(() => unwrap(failure));

  assert.ok(error instanceof ApiError);
  assert.equal(error.failure, failure);
  assert.equal(error.message, 'The API answered 404');
});

test('href is the address of a GET under the base', () => {
  const http = createClient({ baseUrl: '/api' });

  assert.equal(
    http.href('/flows/:flow/recording', { params: { flow: 'f 1' } }),
    '/api/flows/f%201/recording',
  );
  assert.equal(http.href('/flows', { query: { page: 3 } }), '/api/flows?page=3');
});

function captured(run) {
  try {
    run();
  } catch (error) {
    return error;
  }

  return undefined;
}

test("with a fallback every failure carries an error body: the server's, else the fallback's", async () => {
  const seen = [];
  const { fetch } = fakeFetch(
    jsonResponse(404, { code: 'missing' }),
    new Response('<html>Bad gateway</html>', {
      status: 502,
      headers: { 'content-type': 'text/html' },
    }),
    new TypeError('fetch failed'),
  );
  const http = createClient({
    baseUrl: '/api',
    fetch,
    fallback: async (failure) => ({ code: `${failure.kind}:${failure.status ?? '-'}` }),
    onFailure: (failure) => seen.push(failure.error.code),
  });

  assert.deepEqual(await http.get('/health'), {
    ok: false,
    kind: 'refused',
    status: 404,
    error: { code: 'missing' },
  });
  assert.deepEqual(await http.get('/health'), {
    ok: false,
    kind: 'unexpected',
    status: 502,
    error: { code: 'unexpected:502' },
  });
  assert.deepEqual(await http.get('/health'), {
    ok: false,
    kind: 'network',
    message: 'fetch failed',
    error: { code: 'network:-' },
  });
  assert.deepEqual(seen, ['missing', 'unexpected:502', 'network:-']);
});

test("a checking client checks the params by the operation's schema, and sends no body that may be left out", async () => {
  const { fetch, requests } = fakeFetch(jsonResponse(200, { id: chatId, title: 'A' }));
  const http = createClient({ baseUrl: '/api', fetch, validate: chats });

  const bad = await http.post('/chats/:chatId/close', { params: { chatId: 'nope' } });

  assert.equal(bad.kind, 'invalid');
  assert.equal(bad.part, 'params');
  assert.deepEqual(bad.issues[0].path, ['chatId']);
  assert.equal(bad.issues[0].code, 'invalid_format');
  assert.equal(requests.length, 0);

  // A body that may be left out isn't sent.
  assert.equal((await http.post('/chats/:chatId/close', { params: { chatId } })).ok, true);
  assert.equal(requests[0].body, undefined);
});

test('createHref is the address of a GET, with no client', () => {
  const href = createHref('/api');

  assert.equal(
    href('/chats/:chatId/pages/:page', {
      params: { chatId: 'c 1', page: 2 },
      query: { tag: ['a', 'b'] },
    }),
    '/api/chats/c%201/pages/2?tag=a&tag=b',
  );
  assert.equal(createHref()('/flows'), '/flows');
});
