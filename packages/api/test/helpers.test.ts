import assert from 'node:assert/strict';
import { test } from 'node:test';

import * as z from 'zod';

import { bytes, defineContract, defineContracts, stream } from '@jobber-space/api';
import {
  contentDisposition,
  defineContext,
  duty,
  events,
  memoryStore,
  rateLimiter,
} from '@jobber-space/api/server';
import type { Duty } from '@jobber-space/api/server';

// Internal: how the limiter keys an address, tested from the build.
import { ipKey } from '../dist/server/limits.js';
import { serve } from './fixtures.ts';

/* The server's helpers: a stream from a callback, a file, a duty, a rate limit. Invented data. */

const answers = defineContract([
  {
    method: 'GET',
    path: '/answers/:answer',
    response: { 200: stream({ token: z.object({ text: z.string() }), done: z.null() }) },
  },
  { method: 'GET', path: '/invoices/:invoice', response: { 200: bytes() } },
  {
    method: 'POST',
    path: '/sign-in',
    response: { 204: null, 429: 'errors.too-many' },
  },
]);

const api = defineContracts([answers]);

const at = (path: string, init: RequestInit = {}) =>
  new Request(`http://api.example.com${path}`, init);

const sent = async (response: Response) =>
  (await response.text()).replaceAll(': keep-alive\n\n', '');

test('events: a callback’s events in order, started at the first read, ended by its promise', async () => {
  let started = false;
  const context = defineContext(api, { context: () => ({}) });
  const { server } = serve(context, [
    context
      .routes(answers)
      .get('/answers/:answer', ({ response }) =>
        response(
          200,
          events(async (emit) => {
            started = true;
            emit('token', { text: 'Hel' });
            await Promise.resolve();
            emit('token', { text: 'lo' });
            emit('done', null);
          }),
        ),
      )
      .get('/invoices/:invoice', ({ response }) => response(200, ''))
      .post('/sign-in', ({ response }) => response(204)),
  ]);
  const answer = await server.fetch(at('/answers/a1'));

  assert.equal(answer.headers.get('content-type'), 'text/event-stream');
  assert.equal(
    await sent(answer),
    'event: token\ndata: {"text":"Hel"}\n\nevent: token\ndata: {"text":"lo"}\n\nevent: done\ndata: null\n\n',
  );
  assert.ok(started);
});

test('events: a source’s error ends the stream, a cleanup runs once the client leaves', async () => {
  const failing = events<{ event: 'token'; data: string }>((emit, _signal, end) => {
    emit('token', 'a');
    end(new Error('the model is down'));
  });
  const read: string[] = [];

  await assert.rejects(async () => {
    for await (const { data } of failing) {
      read.push(data);
    }
  }, /the model is down/);
  assert.deepEqual(read, ['a']);

  let unsubscribed = 0;
  let aborted = false;
  let listener: ((text: string) => void) | undefined;
  const subscription = events<{ event: 'token'; data: string }>((emit, signal) => {
    listener = (text) => emit('token', text);
    signal.addEventListener('abort', () => {
      aborted = true;
    });

    return () => {
      unsubscribed += 1;
    };
  });
  const iterator = subscription[Symbol.asyncIterator]();
  const first = iterator.next();

  listener?.('hi');
  assert.deepEqual(await first, { done: false, value: { event: 'token', data: 'hi' } });
  await iterator.return?.();
  await iterator.return?.();
  assert.equal(unsubscribed, 1);
  assert.ok(aborted);
});

test('contentDisposition: a name in plain ASCII, and in UTF-8 when it isn’t one', async () => {
  assert.equal(contentDisposition('report.pdf'), 'attachment; filename="report.pdf"');
  assert.equal(contentDisposition(undefined, true), 'inline');
  assert.equal(
    contentDisposition('Счёт 42 (final).pdf'),
    `attachment; filename="____ 42 (final).pdf"; filename*=UTF-8''%D0%A1%D1%87%D1%91%D1%82%2042%20%28final%29.pdf`,
  );

  const context = defineContext(api, { context: () => ({}) });
  const { server } = serve(context, [
    context
      .routes(answers)
      .get('/answers/:answer', ({ response }) =>
        response(
          200,
          events(() => {}),
        ),
      )
      .get('/invoices/:invoice', ({ response, responseHeaders }) => {
        responseHeaders.set('content-disposition', contentDisposition('Счёт.pdf'));

        return response(200, new Blob(['%PDF'], { type: 'application/pdf' }));
      })
      .post('/sign-in', ({ response }) => response(204)),
  ]);
  const invoice = await server.fetch(at('/invoices/i1'));

  assert.equal(invoice.headers.get('content-type'), 'application/pdf');
  assert.match(invoice.headers.get('content-disposition') ?? '', /filename\*=UTF-8''%D0%A1/);
  assert.equal(await invoice.text(), '%PDF');
});

/** An app's own access: asking is what does the duty, not reading the object. */
class Access {
  readonly #granted: readonly string[];
  readonly #owed: Duty | undefined;

  constructor(granted: readonly string[], owed?: Duty) {
    this.#granted = granted;
    this.#owed = owed;
  }

  readonly user = 'ana@example.com';

  can(permission: string) {
    this.#owed?.done();

    return this.#granted.includes(permission);
  }
}

test('duty: a success with a duty not done is a 500 and a report; one done, a public one, or a refusal, owes none', async () => {
  const context = defineContext(api, {
    context: (request) => ({
      access: new Access(
        ['invoices.read'],
        new URL(request.url).pathname.endsWith('public') ? undefined : duty(request, 'access'),
      ),
    }),
  });
  const { server, reports } = serve(context, [
    context
      .routes(answers)
      .get('/answers/:answer', ({ response }) =>
        response(
          200,
          events(() => {}),
        ),
      )
      .get('/invoices/:invoice', ({ params, access, response }) => {
        if (params.invoice === 'checked' && !access.can('invoices.read')) {
          throw new Error('unreachable');
        }

        // Reading the object asks nothing: the duty stays owed.
        return response(200, access.user);
      })
      .post('/sign-in', ({ response }) => response(204)),
  ]);

  assert.equal((await server.fetch(at('/invoices/checked'))).status, 200);
  assert.equal((await server.fetch(at('/invoices/public'))).status, 200);
  assert.equal(reports.length, 0);

  const unchecked = await server.fetch(at('/invoices/unchecked'));

  assert.equal(unchecked.status, 500);
  assert.ok(reports[0]?.kind === 'error');
  assert.match(String(reports[0].error), /GET \/invoices\/:invoice didn't do its duty: access/);
});

test('duty: owed again once done; one with `settled` judged by what it says once the handler answered', async () => {
  // A check deep in the app's code, which knows at the end whether one is still pending.
  const checks = new WeakMap<Request, { asked: number; passed: number }>();
  const context = defineContext(api, {
    context: (request) => {
      const state = { asked: 0, passed: 0 };

      checks.set(request, state);

      return {
        owed: duty(request, 'load'),
        checked: duty(request, 'checks', () => state.asked > 0 && state.passed === state.asked),
      };
    },
  });
  const { server, reports } = serve(context, [
    context
      .routes(answers)
      .get('/answers/:answer', ({ response }) =>
        response(
          200,
          events(() => {}),
        ),
      )
      .get('/invoices/:invoice', ({ params, request, owed, response }) => {
        const state = checks.get(request)!;

        owed.done();
        state.asked += 1;
        state.passed += 1;

        // A check asked for once the record is loaded: owed again, until it is done in turn.
        if (params.invoice !== 'early') {
          owed.owe();
          state.asked += 1;
        }

        if (params.invoice === 'loaded') {
          owed.done();
          state.passed += 1;
        }

        return response(200, params.invoice);
      })
      .post('/sign-in', ({ response }) => response(204)),
  ]);

  assert.equal((await server.fetch(at('/invoices/early'))).status, 200);
  assert.equal((await server.fetch(at('/invoices/loaded'))).status, 200);
  assert.equal(reports.length, 0);
  assert.equal((await server.fetch(at('/invoices/pending'))).status, 500);
  assert.ok(reports[0]?.kind === 'error');
  assert.match(String(reports[0].error), /didn't do its duty: load, checks/);
});

test('memoryStore: a window per key; with blockMs, over the limit is refused for it, counting nothing', async () => {
  const store = memoryStore();
  const plain = { limit: 2, ttlMs: 60_000 };
  const blocking = { ...plain, blockMs: 600_000 };
  const before = Date.now();

  for (let hit = 0; hit < 3; hit += 1) {
    await store.hit('plain', plain);
    await store.hit('blocked', blocking);
  }

  const plainWindow = await store.hit('plain', plain);
  const blocked = await store.hit('blocked', blocking);

  // Without a block, the window counts on and ends as it would.
  assert.equal(plainWindow.count, 4);
  assert.ok(plainWindow.resetAt <= before + 60_000 + 50);
  // Blocked from the hit that went over: no hit after it counts, nor moves its end.
  assert.equal(blocked.count, 3);
  assert.ok(blocked.resetAt >= before + 600_000);
  assert.equal((await store.hit('blocked', blocking)).resetAt, blocked.resetAt);
});

test('rateLimiter: refused with 429 and Retry-After once over, by address and by value', async () => {
  const limits = rateLimiter({ store: memoryStore() });
  const context = defineContext(api, {
    context: () => ({}),
    translate: (key, _request, values) => `${key} ${JSON.stringify(values)}`,
  });
  const { server } = serve(context, [
    context
      .routes(answers)
      .get('/answers/:answer', ({ response }) =>
        response(
          200,
          events(() => {}),
        ),
      )
      .get('/invoices/:invoice', ({ response }) => response(200, ''))
      .post('/sign-in', async ({ request, response }) => {
        await limits.count(request, {
          key: 'sign-in',
          ip: { limit: 3, ttlMs: 60_000 },
          by: { value: request.headers.get('x-email') ?? '', limit: 2, ttlMs: 900_000 },
        });

        return response(204);
      }),
  ]);
  const signIn = (ip: string, email: string) =>
    server.fetch(at('/sign-in', { method: 'POST', headers: { 'x-email': email } }), { ip });

  assert.equal((await signIn('203.0.113.7', 'ana@example.com')).status, 204);
  assert.equal((await signIn('203.0.113.8', 'ana@example.com')).status, 204);

  const byEmail = await signIn('203.0.113.9', 'ana@example.com');
  const problem = await byEmail.json();

  assert.equal(byEmail.status, 429);
  assert.equal(problem.code, 'errors.too-many');
  assert.equal(byEmail.headers.get('retry-after'), '900');
  assert.match(problem.detail, /"limit":2/);

  // One /64 is one caller: three hits from it, a fourth refused.
  await signIn('2001:db8:1:2::a', 'bob@example.com');
  await signIn('2001:db8:1:2::b', 'eve@example.com');
  await signIn('2001:db8:1:2:ffff::c', 'kim@example.com');
  assert.equal((await signIn('2001:db8:1:2::d', 'lee@example.com')).status, 429);
  assert.equal((await signIn('2001:db8:1:3::d', 'lee@example.com')).status, 204);
});

test('ipKey: IPv4 as it is, IPv4 inside IPv6 as IPv4, IPv6 by its /64', () => {
  assert.equal(ipKey('203.0.113.7'), '203.0.113.7');
  assert.equal(ipKey('::ffff:203.0.113.7'), '203.0.113.7');
  assert.equal(ipKey('2001:DB8:0001:0002:aaaa::1'), '2001:db8:1:2::/64');
  assert.equal(ipKey('2001:db8::1'), '2001:db8:0:0::/64');
  assert.equal(ipKey('fe80::1%eth0'), 'fe80:0:0:0::/64');
  assert.equal(ipKey('::1'), '0:0:0:0::/64');
});
