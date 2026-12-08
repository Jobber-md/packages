import assert from 'node:assert/strict';
import { test } from 'node:test';

import { defineClient, subscribe } from '@jobber-space/api/client';
import type { ClientOptions } from '@jobber-space/api/client';
import type { Server } from '@jobber-space/api/server';

import { api, fakeFetch, flowId, makeServer } from './fixtures.ts';

const fetchOf =
  (server: Server, user?: string) =>
  (url: string | URL | Request, init: RequestInit = {}) => {
    const headers = new Headers(init.headers);

    if (user) {
      headers.set('authorization', `Bearer ${user}`);
    }

    return server.fetch(new Request(url, { ...init, headers }));
  };

/** A client of the API over the server, as a user. */
const clientOf = (
  server: Server,
  user?: string,
  options: Omit<ClientOptions<typeof api>, 'baseUrl' | 'throw'> = {},
) =>
  defineClient<typeof api>()({
    baseUrl: 'http://api.example.com/api',
    fetch: fetchOf(server, user),
    ...options,
  });

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

test('a stream read to its end by a call: each event to its handler, checked by its schema', async () => {
  const { server } = makeServer();
  const progress: number[] = [];
  const notes: unknown[] = [];

  const result = await clientOf(server, 'ana', { validate: api }).get('/flows/:flow/progress', {
    params: { flow: flowId },
    events: { progress: (data) => progress.push(data.done), note: (data) => notes.push(data) },
  });

  assert.deepEqual(result, { ok: true, status: 200, data: undefined });
  assert.deepEqual(progress, [1, 2]);
  assert.deepEqual(notes, ['half way']);
});

test('a handler that throws stops no other event; the call rejects with its error at the end', async () => {
  const { server } = makeServer();
  const progress: number[] = [];
  const notes: unknown[] = [];
  const broken = new Error('The first handler broke');

  await assert.rejects(
    clientOf(server, 'ana').get('/flows/:flow/progress', {
      params: { flow: flowId },
      events: {
        progress: (data) => {
          progress.push(data.done);

          if (data.done === 1) {
            throw broken;
          }
        },
        note: (data) => notes.push(data),
      },
    }),
    broken,
  );
  assert.deepEqual(progress, [1, 2]);
  assert.deepEqual(notes, ['half way']);
});

test('a stream refused before it begins is a call’s refusal', async () => {
  const { server } = makeServer();
  const result = await clientOf(server).get('/flows/:flow/progress', {
    params: { flow: flowId },
    events: {},
  });

  assert.ok(!result.ok && result.kind === 'refused');
  assert.equal(result.status, 401);
});

test('a stream the network cut is a network failure, after the events that came', async () => {
  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(encoder.encode('event: progress\ndata: {"done":1}\n\n'));
    },
    pull(controller) {
      controller.error(new TypeError('network error'));
    },
  });
  const { fetch, requests } = fakeFetch(
    new Response(body, { headers: { 'content-type': 'text/event-stream' } }),
  );
  const progress: number[] = [];

  const result = await defineClient<typeof api>()({ baseUrl: 'http://x/api', fetch }).get(
    '/flows/:flow/progress',
    { params: { flow: flowId }, events: { progress: (data) => progress.push(data.done) } },
  );

  assert.deepEqual(result, { ok: false, kind: 'network', message: 'network error' });
  assert.deepEqual(progress, [1]);
  assert.equal(requests[0]?.headers.get('accept'), 'text/event-stream, application/problem+json');
});

test('a subscription hands its events to their handlers until it is closed', async () => {
  const { server } = makeServer();
  const progress: number[] = [];
  let opened = 0;

  const close = subscribe(clientOf(server, 'ana'), '/flows/:flow/progress', {
    params: { flow: flowId },
    events: { progress: (data) => progress.push(data.done) },
    onOpen: () => {
      opened += 1;
    },
  });

  await wait(50);
  close();

  assert.equal(opened, 1);
  // Without `validate`, data is taken as the server sent it: the server dropped the bad one.
  assert.deepEqual(progress, [1, 2]);
});

test("a subscription's handler that throws stops no other event: the error goes to onError", async () => {
  const { server } = makeServer();
  const progress: number[] = [];
  const errors: unknown[] = [];
  const broken = new Error('The first handler broke');

  const close = subscribe(clientOf(server, 'ana'), '/flows/:flow/progress', {
    params: { flow: flowId },
    events: {
      progress: (data) => {
        progress.push(data.done);

        if (data.done === 1) {
          throw broken;
        }
      },
    },
    onError: (error) => errors.push(error),
  });

  await wait(50);
  close();

  assert.deepEqual(progress, [1, 2]);
  assert.deepEqual(errors, [broken]);
});

test("without onError, a handler's error is reported as an event listener's", async () => {
  const { server } = makeServer();
  const reported: unknown[] = [];
  const broken = new Error('The handler broke');
  const own = globalThis.reportError;

  // Node has no `reportError`; a browser's is what the subscription calls.
  globalThis.reportError = (error) => reported.push(error);

  try {
    const close = subscribe(clientOf(server, 'ana'), '/flows/:flow/progress', {
      params: { flow: flowId },
      events: {
        progress: () => {
          throw broken;
        },
      },
    });

    await wait(50);
    close();
  } finally {
    globalThis.reportError = own;
  }

  assert.deepEqual(reported, [broken, broken]);
});

test('a subscription that ends is reopened after the wait it sets', async () => {
  const { server } = makeServer();
  let opened = 0;
  let lost = 0;

  const close = subscribe(clientOf(server, 'ana'), '/flows/:flow/progress', {
    params: { flow: flowId },
    events: {},
    reopen: { firstMs: 5, lastMs: 5 },
    onOpen: () => {
      opened += 1;
    },
    onLost: () => {
      lost += 1;
    },
  });

  await wait(100);
  close();

  assert.ok(opened >= 3, `opened ${String(opened)} times`);
  assert.ok(lost >= 2);
});

test("a subscription takes the client's headers and init; anything but a client is a programming error", async () => {
  const { server } = makeServer();
  const seen: Request[] = [];
  const http = defineClient<typeof api>()({
    baseUrl: 'http://api.example.com/api',
    headers: () => ({ authorization: 'Bearer ana', 'x-language': 'ro' }),
    init: { credentials: 'include' },
    fetch: (url, init) => {
      const request = new Request(url, init);

      seen.push(request);
      return server.fetch(request);
    },
  });

  const close = subscribe(http, '/flows/:flow/progress', { params: { flow: flowId }, events: {} });

  await wait(20);
  close();

  assert.equal(seen[0]?.headers.get('x-language'), 'ro');
  assert.equal(seen[0]?.headers.get('accept'), 'text/event-stream');
  assert.equal(seen[0]?.credentials, 'include');
  assert.throws(
    // @ts-expect-error the types want a client too
    () => subscribe({}, '/flows/:flow/progress', { params: { flow: flowId }, events: {} }),
    /Not a client of defineClient/,
  );
});

/** A fetch that answers every request with what `answer` makes of its number, counting them. */
function counted(answer: (n: number) => Response | Promise<Response>) {
  const requests: Request[] = [];

  const fetch = async (url: string | URL | Request, init?: RequestInit) => {
    requests.push(new Request(url, init));
    return answer(requests.length);
  };

  return { fetch, requests, http: defineClient<typeof api>()({ baseUrl: 'http://x/api', fetch }) };
}

const events = (text: string) =>
  new Response(text, { headers: { 'content-type': 'text/event-stream' } });

test('a subscription closed by a handler hands on no event read before it', async () => {
  const { http } = counted(() =>
    events('event: progress\ndata: {"done":1}\n\nevent: progress\ndata: {"done":2}\n\n'),
  );
  const progress: number[] = [];

  const close = subscribe(http, '/flows/:flow/progress', {
    params: { flow: flowId },
    events: {
      progress: (data) => {
        progress.push(data.done);
        close();
      },
    },
  });

  await wait(30);

  assert.deepEqual(progress, [1]);
});

test('a request without an answer is given up after the idle wait, and tried again', async () => {
  let requests = 0;
  const http = defineClient<typeof api>()({
    baseUrl: 'http://x/api',
    // It never answers, and rejects on its signal as a real fetch does.
    fetch: (_url, init) =>
      new Promise((_resolve, reject) => {
        requests += 1;
        init?.signal?.addEventListener('abort', () => reject(init.signal?.reason as Error));
      }),
  });

  const close = subscribe(http, '/flows/:flow/progress', {
    params: { flow: flowId },
    events: {},
    reopen: { firstMs: 5, lastMs: 5, idleMs: 20 },
  });

  await wait(150);
  close();

  assert.ok(requests >= 3, `requested ${String(requests)} times`);
});

test('a 204 closes a subscription: the server has nothing to follow', async () => {
  const { http, requests } = counted(() => new Response(null, { status: 204 }));
  let opened = 0;

  const close = subscribe(http, '/flows/:flow/progress', {
    params: { flow: flowId },
    events: {},
    reopen: { firstMs: 5, lastMs: 5 },
    onOpen: () => {
      opened += 1;
    },
  });

  await wait(60);
  close();

  assert.equal(requests.length, 1);
  assert.equal(opened, 0);
});

test("a success that isn't a stream opens nothing, and is tried again", async () => {
  const { http, requests } = counted(
    () => new Response('<p>Sign in</p>', { headers: { 'content-type': 'text/html' } }),
  );
  let opened = 0;

  const close = subscribe(http, '/flows/:flow/progress', {
    params: { flow: flowId },
    events: {},
    reopen: { firstMs: 5, lastMs: 5 },
    onOpen: () => {
      opened += 1;
    },
  });

  await wait(60);
  close();

  assert.equal(opened, 0);
  assert.ok(requests.length >= 2, `requested ${String(requests.length)} times`);
});

test("what the client's hooks throw goes to onError, and the stream is tried again", async () => {
  const broken = new TypeError('The hook broke');
  const errors: unknown[] = [];
  const { fetch } = counted(() => events(''));
  const http = defineClient<typeof api>()({
    baseUrl: 'http://x/api',
    fetch,
    onResponse: () => {
      throw broken;
    },
  });

  const close = subscribe(http, '/flows/:flow/progress', {
    params: { flow: flowId },
    events: {},
    reopen: { firstMs: 5, lastMs: 5 },
    onError: (error) => errors.push(error),
  });

  await wait(60);
  close();

  assert.ok(errors.length >= 2, `reported ${String(errors.length)} times`);
  assert.ok(errors.every((error) => error === broken));
});

test('an empty id forgets the last: no Last-Event-ID is sent back', async () => {
  const { http, requests } = counted((n) =>
    events(n === 1 ? 'id: 7\ndata: {}\n\n' : n === 2 ? 'id\ndata: {}\n\n' : ''),
  );

  const close = subscribe(http, '/flows/:flow/progress', {
    params: { flow: flowId },
    events: {},
    reopen: { firstMs: 5, lastMs: 5 },
  });

  await wait(60);
  close();

  assert.equal(requests[0]?.headers.get('last-event-id'), null);
  assert.equal(requests[1]?.headers.get('last-event-id'), '7');
  assert.equal(requests[2]?.headers.get('last-event-id'), null);
});
