import assert from 'node:assert/strict';
import { test } from 'node:test';

import { ApiError, createHref, defineClient } from '@jobber-space/api/client';
import type { ClientOptions } from '@jobber-space/api/client';
import type { Server } from '@jobber-space/api/server';

import {
  api,
  fakeFetch,
  flowId,
  jsonResponse,
  makeServer,
  problem,
  problemResponse,
} from './fixtures.ts';

const flow = { id: flowId, name: 'Welcome' };

/** The id each request of `over` names itself by, as a gateway would give it. */
const requestId = 'req-7f3a';

/** A client whose fetch goes straight to the test server. */
function over(server: Server, options: Omit<ClientOptions<typeof api>, 'baseUrl' | 'throw'> = {}) {
  return defineClient<typeof api>()({
    baseUrl: 'http://api.example.com/api',
    fetch: (url, init) => {
      const request = new Request(url, init);

      request.headers.set('x-request-id', requestId);

      return server.fetch(request);
    },
    ...options,
  });
}

test('a call sends the path, query, headers and body it is given', async () => {
  const { fetch, requests } = fakeFetch(jsonResponse(200, flow));
  const http = defineClient<typeof api>()({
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

  assert.ok(request);
  assert.equal(request.url, 'https://api.example.com/api/flows/a%2Fb%3Fc/publish');
  assert.equal(request.method, 'POST');
  assert.equal(request.body, '{"note":"hi"}');
  assert.equal(request.headers.get('content-type'), 'application/json');
  assert.equal(request.headers.get('accept'), 'application/json, application/problem+json');
  assert.equal(request.headers.get('x-tenant-id'), 't1');
  assert.equal(request.headers.has('x-skip'), false);

  await http.get('/flows', { query: { tag: ['x', 'y'], page: 2 } }).catch(() => {});
  assert.equal(requests[1]?.url, 'https://api.example.com/api/flows?tag=x&tag=y&page=2');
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
      error: problem(403, 'flows.publish.forbidden', 'Nu puteți publica fluxuri'),
      requestId,
    },
  );

  const ana = over(server, { headers: () => ({ authorization: 'Bearer ana' }), validate: api });

  assert.deepEqual(await ana.post('/flows/:flow/publish', { params: { flow: flowId }, body: {} }), {
    ok: true,
    status: 200,
    data: flow,
  });
  assert.deepEqual(await ana.delete('/flows/:flow', { params: { flow: flowId } }), {
    ok: false,
    kind: 'unexpected',
    status: 500,
    error: problem(500, 'http-500', 'Something went wrong'),
    requestId,
  });
});

test('a common error is refused too: 401 by the common code', async () => {
  const { server } = makeServer();
  const result = await over(server, { validate: api }).get('/flows');

  assert.deepEqual(result, {
    ok: false,
    kind: 'refused',
    status: 401,
    error: problem(401, 'errors.session-required', 'Sign in to go on'),
    requestId,
  });
});

test('a checking client refuses a request its schemas refuse, before sending it', async () => {
  const { fetch, requests } = fakeFetch();
  const http = defineClient<typeof api>()({ baseUrl: '/api', fetch, validate: api });

  const bad = await http.post('/flows/:flow/publish', { params: { flow: 'nope' }, body: {} });

  assert.ok(!bad.ok && bad.kind === 'invalid');
  assert.equal(bad.part, 'params');

  const long = await http.post('/flows/:flow/publish', {
    params: { flow: flowId },
    body: { note: 'far too long' },
  });

  assert.ok(!long.ok && long.kind === 'invalid');
  assert.equal(long.part, 'body');
  assert.equal(requests.length, 0);
  // @ts-expect-error a path outside the contracts: the client throws, a programming error
  await assert.rejects(http.get('/nowhere'), /isn't an operation of the contracts/);
});

const unexpected = (error: unknown) => ({ ok: false, kind: 'unexpected', status: 403, error });

test("an error that isn't a problem is unexpected: a gateway's JSON, a problem without a code", async () => {
  const gateway = { message: 'proxy says no' };
  const coded = { code: 'flows.list.forbidden', detail: 'No' };

  for (const validate of [api, undefined]) {
    const { fetch } = fakeFetch(
      jsonResponse(403, gateway),
      jsonResponse(403, coded),
      problemResponse(403, { title: 'Forbidden', detail: 'No' }),
      problemResponse(403, coded),
    );
    const http = defineClient<typeof api>()({ baseUrl: '/api', fetch, validate });

    assert.deepEqual(await http.get('/flows'), unexpected(gateway));
    assert.deepEqual(await http.get('/flows'), unexpected(coded));
    assert.deepEqual(await http.get('/flows'), unexpected({ title: 'Forbidden', detail: 'No' }));
    assert.deepEqual(await http.get('/flows'), {
      ok: false,
      kind: 'refused',
      status: 403,
      error: coded,
    });
  }
});

test('a problem without a detail is still refused: its title, or else its code, is the detail', async () => {
  const titled = { code: 'flows.list.forbidden', title: 'Forbidden' };
  const bare = { code: 'flows.list.forbidden' };

  for (const validate of [api, undefined]) {
    const { fetch } = fakeFetch(problemResponse(403, titled), problemResponse(403, bare));
    const http = defineClient<typeof api>()({ baseUrl: '/api', fetch, validate });

    assert.deepEqual(await http.get('/flows'), {
      ok: false,
      kind: 'refused',
      status: 403,
      error: { ...titled, detail: 'Forbidden' },
    });
    assert.deepEqual(await http.get('/flows'), {
      ok: false,
      kind: 'refused',
      status: 403,
      error: { ...bare, detail: 'flows.list.forbidden' },
    });
  }
});

test("a fallback gives every failure the server sent no error body for one: a network that's down", async () => {
  const { fetch } = fakeFetch(new TypeError('fetch failed'));
  const http = defineClient<typeof api>()({
    baseUrl: '/api',
    fetch,
    fallback: (failure) => ({ code: failure.kind, detail: 'The service is unavailable' }),
  });

  assert.deepEqual(await http.get('/health'), {
    ok: false,
    kind: 'network',
    message: 'fetch failed',
    error: { code: 'network', detail: 'The service is unavailable' },
  });
});

test('a file is a Blob; nothing is undefined', async () => {
  const { server } = makeServer();
  const http = over(server, { headers: () => ({ authorization: 'Bearer ana' }) });
  const recording = await http.get('/flows/:flow/recording', { params: { flow: flowId } });

  assert.ok(recording.ok && recording.data instanceof Blob);
  assert.equal(await recording.data.text(), 'RIFF');

  const later = await http.post('/flows/:flow/publish', {
    params: { flow: flowId },
    body: { note: 'later' },
  });

  assert.deepEqual(later, { ok: true, status: 202, data: undefined });
});

test('href: the address of a GET under the base, its params encoded', () => {
  assert.equal(
    createHref<typeof api>('/api')('/flows/:flow/recording', { params: { flow: 'f 1' } }),
    '/api/flows/f%201/recording',
  );
});

test("a client that throws: a success's data, a failure's ApiError after onFailure", async () => {
  const { server } = makeServer();
  const failures: string[] = [];
  const loud = defineClient<typeof api>()({
    baseUrl: 'http://api.example.com/api',
    fetch: (url, init) => server.fetch(new Request(url, init)),
    onFailure: (failure) => {
      failures.push(failure.kind);
    },
    throw: true,
  });
  const publish = { params: { flow: flowId }, body: {} };

  assert.equal(await loud.get('/health'), 'ok');
  await assert.rejects(
    loud.post('/flows/:flow/publish', publish),
    (error) =>
      error instanceof ApiError &&
      error.failure.kind === 'refused' &&
      error.failure.status === 401 &&
      error.failure.error.code === 'errors.session-required',
  );
  assert.deepEqual(failures, ['refused']);

  const result = await over(server).post('/flows/:flow/publish', publish);

  assert.ok(!result.ok && result.kind === 'refused');
});

test('a body the network cuts after its headers is a network failure', async () => {
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(new TextEncoder().encode('{"id":'));
    },
    pull(controller) {
      controller.error(new TypeError('terminated'));
    },
  });
  const { fetch } = fakeFetch(
    new Response(body, { headers: { 'content-type': 'application/json' } }),
  );

  const result = await defineClient<typeof api>()({ baseUrl: 'http://x/api', fetch }).get('/flows');

  assert.deepEqual(result, { ok: false, kind: 'network', message: 'terminated' });
});

test("what onResponse throws is the call's, never a network failure", async () => {
  const { fetch } = fakeFetch(jsonResponse(200, flow));
  const broken = new TypeError('The hook broke');
  const http = defineClient<typeof api>()({
    baseUrl: 'http://x/api',
    fetch,
    onResponse: () => {
      throw broken;
    },
  });

  await assert.rejects(http.get('/flows'), broken);
});
