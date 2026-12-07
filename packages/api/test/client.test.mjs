import assert from 'node:assert/strict';
import { test } from 'node:test';

import { ApiError, createHref, defineClient, unwrap } from '../dist/client.js';
import { api, fakeFetch, flowId, jsonResponse, makeServer } from './fixtures.mjs';

const flow = { id: flowId, name: 'Welcome' };

/** A client whose fetch goes straight to the test server. */
function over(server, options = {}) {
  return defineClient(api, {
    baseUrl: 'http://api.example.com/api',
    fetch: (url, init) => server.fetch(new Request(url, init)),
    ...options,
  });
}

test('a call sends the path, query, headers and body it is given', async () => {
  const { fetch, requests } = fakeFetch(jsonResponse(200, flow));
  const http = defineClient(api, {
    baseUrl: 'https://api.example.com/api/',
    fetch,
    headers: () => ({ 'accept-language': 'en', 'x-tenant-id': 'own' }),
  });

  const result = await http.post('/flows/:flow/publish', {
    params: { flow: 'a/b?c' },
    headers: { 'x-tenant-id': 't1', 'x-skip': undefined },
    body: { note: 'hi' },
  });

  assert.deepEqual(result, { ok: true, status: 200, data: flow });

  const [request] = requests;

  assert.equal(request.url, 'https://api.example.com/api/flows/a%2Fb%3Fc/publish');
  assert.equal(request.method, 'POST');
  assert.equal(request.body, '{"note":"hi"}');
  assert.equal(request.headers.get('content-type'), 'application/json');
  assert.equal(request.headers.get('x-tenant-id'), 't1');
  assert.equal(request.headers.has('x-skip'), false);

  await http.get('/flows', { query: { tag: ['x', 'y'], page: 2 } }).catch(() => {});
  assert.equal(requests[1].url, 'https://api.example.com/api/flows?tag=x&tag=y&page=2');
});

test("over the server: a success, and a refusal with its code and text in the caller's language", async () => {
  const { server } = makeServer();
  const http = over(server, {
    headers: () => ({ authorization: 'Bearer ion', 'accept-language': 'ro' }),
  });

  assert.deepEqual(
    await http.post('/flows/:flow/publish', { params: { flow: flowId }, body: {} }),
    {
      ok: false,
      kind: 'refused',
      status: 403,
      error: { code: 'flows.publish.forbidden', text: 'Nu puteți publica fluxuri' },
    },
  );

  const ana = over(server, { headers: () => ({ authorization: 'Bearer ana' }), validate: true });

  assert.deepEqual(await ana.post('/flows/:flow/publish', { params: { flow: flowId }, body: {} }), {
    ok: true,
    status: 200,
    data: flow,
  });
  assert.deepEqual(await ana.delete('/flows/:flow', { params: { flow: flowId } }), {
    ok: false,
    kind: 'unexpected',
    status: 500,
    error: { code: 'http-500', text: 'Something went wrong' },
  });
});

test('a common error is refused too: 401 by the common code', async () => {
  const { server } = makeServer();
  const result = await over(server, { validate: true }).get('/flows');

  assert.deepEqual(result, {
    ok: false,
    kind: 'refused',
    status: 401,
    error: { code: 'errors.session-required', text: 'Sign in to go on' },
  });
});

test('a checking client refuses a request its schemas refuse, before sending it', async () => {
  const { fetch, requests } = fakeFetch();
  const http = defineClient(api, { baseUrl: '/api', fetch, validate: true });

  const bad = await http.post('/flows/:flow/publish', { params: { flow: 'nope' }, body: {} });

  assert.equal(bad.kind, 'invalid');
  assert.equal(bad.part, 'params');

  const long = await http.post('/flows/:flow/publish', {
    params: { flow: flowId },
    body: { note: 'far too long' },
  });

  assert.equal(long.part, 'body');
  assert.equal(requests.length, 0);
  await assert.rejects(http.get('/nowhere'), /isn't an operation of the contracts/);
});

test('a checking client reads an error body without a code or text as unexpected', async () => {
  const { fetch } = fakeFetch(jsonResponse(403, { message: 'proxy says no' }));
  const http = defineClient(api, { baseUrl: '/api', fetch, validate: true });

  assert.deepEqual(await http.get('/flows'), {
    ok: false,
    kind: 'unexpected',
    status: 403,
    error: { message: 'proxy says no' },
  });
});

test("a fallback gives every failure the server sent no error body for one: a network that's down", async () => {
  const { fetch } = fakeFetch(new TypeError('fetch failed'));
  const http = defineClient(api, {
    baseUrl: '/api',
    fetch,
    fallback: (failure) => ({ code: failure.kind, text: 'The service is unavailable' }),
  });

  assert.deepEqual(await http.get('/health'), {
    ok: false,
    kind: 'network',
    message: 'fetch failed',
    error: { code: 'network', text: 'The service is unavailable' },
  });
});

test('a file is a Blob; nothing is undefined', async () => {
  const { server } = makeServer();
  const http = over(server, { headers: () => ({ authorization: 'Bearer ana' }) });
  const recording = await http.get('/flows/:flow/recording', { params: { flow: flowId } });

  assert.ok(recording.data instanceof Blob);
  assert.equal(await recording.data.text(), 'RIFF');

  const later = await http.post('/flows/:flow/publish', {
    params: { flow: flowId },
    body: { note: 'later' },
  });

  assert.deepEqual(later, { ok: true, status: 202, data: undefined });
});

test('href and unwrap', async () => {
  assert.equal(
    createHref('/api')('/flows/:flow/recording', { params: { flow: 'f 1' } }),
    '/api/flows/f%201/recording',
  );
  assert.equal(unwrap({ ok: true, status: 200, data: 1 }), 1);
  assert.throws(
    () => unwrap({ ok: false, kind: 'refused', status: 403, error: { code: 'x', text: 'No' } }),
    (error) => error instanceof ApiError && error.failure.status === 403,
  );
});
