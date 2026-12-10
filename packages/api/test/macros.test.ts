import assert from 'node:assert/strict';
import { test } from 'node:test';

import * as z from 'zod';

import { defineContract, defineContracts } from '@jobber-space/api';
import { cacheControl, defineServer, rateLimit, Refusal, timeout } from '@jobber-space/api/server';

import { serve } from './fixtures.ts';

/* Macros: what a server adds to its routes, each run where a route's options turn it on. */

const ops = defineContract([
  { method: 'GET', path: '/slow', response: { 200: z.string() } },
  { method: 'GET', path: '/quick', response: { 200: z.string() } },
  {
    method: 'GET',
    path: '/reports/:report',
    response: { 200: z.string(), 404: 'reports.not-found' },
  },
  {
    method: 'POST',
    path: '/sign-in',
    body: z.object({ email: z.string().optional() }),
    response: { 204: null, 429: 'errors.too-many' },
  },
  { method: 'GET', path: '/plain', response: { 200: z.string() } },
]);

const api = defineContracts([ops]);

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const at = (path: string, init: RequestInit = {}) =>
  new Request(`http://api.example.com${path}`, init);

const signInAt = (email?: string) =>
  at('/sign-in', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(email === undefined ? {} : { email }),
  });

/** A server whose routes say what each test needs of the package's macros. */
function app(limits = rateLimit()) {
  const handled: string[] = [];
  const server = defineServer(api)
    .macro('timeoutMs', timeout({ default: 1000 }))
    .macro('cache', cacheControl())
    .macro('rateLimit', limits);
  const routes = server
    .routes(ops)
    .get('/slow', { timeoutMs: 20 }, async ({ response }) => {
      await pause(200);

      return response(200, 'late');
    })
    .get('/quick', ({ response }) => response(200, 'in time'))
    .get('/reports/:report', { cache: 'private, max-age=60' }, ({ params, response, fail }) =>
      params.report === 'r1' ? response(200, 'report') : fail(404, 'reports.not-found'),
    )
    .post(
      '/sign-in',
      {
        rateLimit: [
          { limit: 2, windowMs: 60_000 },
          { limit: 1, windowMs: 60_000, key: ({ body }) => body.email?.toLowerCase() },
        ],
      },
      ({ body, response }) => {
        handled.push(body.email ?? '');

        return response(204);
      },
    )
    .get('/plain', { rateLimit: false }, ({ response }) => response(200, 'plain'));
  const { server: served } = serve(server, [routes], {
    statusCodes: { 504: 'errors.timeout' },
  });

  return { server: served, handled };
}

test('timeout: a route that takes longer is a 504 by its status’s code; one in time answers', async () => {
  const { server } = app();
  const slow = await server.fetch(at('/slow'));

  assert.equal(slow.status, 504);
  assert.equal((await slow.json()).code, 'errors.timeout');
  // Its default where a route says none.
  assert.equal(await (await server.fetch(at('/quick'))).text(), '"in time"');
});

test('cacheControl: a success kept as its route says; a refusal never', async () => {
  const { server } = app();
  const found = await server.fetch(at('/reports/r1'));
  const missing = await server.fetch(at('/reports/r2'));

  assert.equal(found.headers.get('cache-control'), 'private, max-age=60');
  assert.equal(missing.status, 404);
  assert.equal(missing.headers.get('cache-control'), null);
  // A route that says nothing has none.
  assert.equal((await server.fetch(at('/plain'))).headers.get('cache-control'), null);
});

test('rateLimit: by address and by the checked body, the standing on every answer, a 429 once over', async () => {
  const { server, handled } = app(
    rateLimit({
      refusal: ({ limit, availableAt }) => ({
        values: { limit },
        details: [{ availableAt: new Date(availableAt).toISOString() }],
      }),
    }),
  );
  const signIn = (email?: string) => server.fetch(signInAt(email), { ip: '203.0.113.7' });
  const first = await signIn('Ana@example.com');

  assert.equal(first.status, 204);
  // The nearest limit: the account's, one a minute.
  assert.equal(first.headers.get('ratelimit-limit'), '1');
  assert.equal(first.headers.get('ratelimit-remaining'), '0');

  // The same account, however written: over its limit.
  const again = await signIn('ana@example.com');
  const problem = await again.json();

  assert.equal(again.status, 429);
  assert.equal(problem.code, 'errors.too-many');
  assert.ok(Date.parse(problem.details[0].availableAt) > Date.now());
  assert.equal(again.headers.get('retry-after'), '60');

  // Without an email the account's limit doesn't count it; the address's, two a minute, does.
  const third = await signIn();

  assert.equal(third.status, 429);
  assert.equal(third.headers.get('ratelimit-limit'), '2');
  assert.deepEqual(handled, ['Ana@example.com']);
});

test('rateLimit: counted once the request is checked; a body it refuses counts nothing', async () => {
  const { server } = app();
  // A form posted as text: a 415 before any limit.
  const plain = () =>
    server.fetch(at('/sign-in', { method: 'POST', body: '{"email":"kim@example.com"}' }), {
      ip: '203.0.113.7',
    });

  assert.equal((await plain()).status, 415);
  assert.equal((await plain()).status, 415);
  assert.equal((await plain()).status, 415);
  assert.equal(
    (await server.fetch(signInAt('kim@example.com'), { ip: '203.0.113.7' })).status,
    204,
  );
});

test("rateLimit: every route's limits beside its own, read of what its macros added; `false` turns all off", async () => {
  const server = defineServer(api)
    .macro('auth', {
      default: true,
      derive: (_on: boolean, { request }) => ({
        caller: { id: request.headers.get('authorization') ?? 'anyone', rate: 2 },
      }),
    })
    .macro(
      'rateLimit',
      rateLimit<{ caller?: { id: string; rate: number } }>({
        every: [
          {
            limit: ({ caller }) => caller?.rate ?? 100,
            windowMs: 60_000,
            key: ({ caller }) => caller?.id,
          },
        ],
      }),
    );
  const routes = server
    .routes(ops)
    .get('/slow', ({ response }) => response(200, 'slow'))
    .get('/quick', ({ response }) => response(200, 'quick'))
    .get('/reports/:report', ({ response }) => response(200, 'report'))
    .post('/sign-in', ({ response }) => response(204))
    .get('/plain', { rateLimit: false }, ({ response }) => response(200, 'plain'));
  const { server: served } = serve(server, [routes]);
  const as = (path: string, who: string) =>
    served.fetch(at(path, { headers: { authorization: who } }), { ip: '203.0.113.7' });

  // One counter for the caller, whichever route it asks.
  assert.equal((await as('/quick', 'ana')).status, 200);
  assert.equal((await as('/reports/r1', 'ana')).status, 200);
  assert.equal((await as('/slow', 'ana')).status, 429);
  // Another caller has its own; a route that turns the macro off counts nothing.
  assert.equal((await as('/slow', 'bob')).status, 200);
  assert.equal((await as('/plain', 'ana')).status, 200);
});

test('macros: `derive` in their order before the check, `beforeHandle` after, each `around` wrapping the next', async () => {
  const order: string[] = [];
  const server = defineServer(api)
    .macro('outer', {
      default: true,
      around: async (_on: boolean, next, { entry }) => {
        order.push(`outer ${entry.address}`);

        const answered = await next();

        order.push('outer done');

        return answered;
      },
    })
    .macro('caller', {
      default: 'ana',
      derive: (name: string) => {
        order.push('caller');

        return { caller: name };
      },
    })
    .macro('role', {
      needs: ['caller'],
      derive: (role: string, { caller }) => {
        order.push(`role of ${caller}`);

        return { role };
      },
      beforeHandle: (role, { body }) => {
        order.push(`checked ${JSON.stringify(body)}`);

        if (role === 'guest') {
          throw new Refusal({ status: 403 });
        }
      },
    });
  const routes = server
    .routes(ops)
    .get('/slow', ({ response }) => response(200, 'slow'))
    .get('/quick', { outer: false, caller: 'bob' }, ({ caller, response }) => {
      order.push(`handler of ${caller}`);

      return response(200, caller);
    })
    .get('/reports/:report', ({ response }) => response(200, 'report'))
    .post('/sign-in', { role: 'admin' }, ({ caller, role, response }) => {
      order.push(`handler of ${caller} as ${role}`);

      return response(204);
    })
    .get('/plain', { role: 'guest' }, ({ response }) => response(200, 'plain'));
  const { server: served } = serve(server, [routes]);

  await served.fetch(signInAt('ana@example.com'));
  assert.deepEqual(order, [
    'outer POST /sign-in',
    'caller',
    'role of ana',
    'checked {"email":"ana@example.com"}',
    'handler of ana as admin',
    'outer done',
  ]);

  // A macro turned off runs nothing; a value given replaces the default.
  order.length = 0;
  assert.equal(await (await served.fetch(at('/quick'))).text(), '"bob"');
  assert.deepEqual(order, ['caller', 'handler of bob']);

  // A refusal of a macro is its operation's.
  order.length = 0;
  assert.equal((await served.fetch(at('/plain'))).status, 403);
});

test('macros: a server refuses a name twice, a need not added before, a route that names no macro, or turns a need off', () => {
  const server = defineServer(api).macro('caller', { derive: (_on: boolean) => ({}) });

  assert.throws(
    // @ts-expect-error: the types know it is there.
    () => server.macro('caller', { derive: () => ({}) }),
    /The server has a macro "caller" already/,
  );
  assert.throws(
    // @ts-expect-error: the types know it isn't.
    () => server.macro('role', { needs: ['session'], derive: () => ({}) }),
    /The macro "role" needs session, which no macro before it is/,
  );
  assert.throws(
    // @ts-expect-error: the types know it isn't.
    () => server.routes(ops).get('/plain', { retries: 3 }, ({ response }) => response(200, '')),
    /GET \/plain names retries, which its server has no macro of/,
  );

  const needing = defineServer(api)
    .macro('caller', { default: true, derive: (_on: boolean) => ({ caller: 'ana' }) })
    .macro('role', { needs: ['caller'], derive: (role: string) => ({ role }) });
  const routes = needing
    .routes(ops)
    .get('/slow', ({ response }) => response(200, ''))
    .get('/quick', ({ response }) => response(200, ''))
    .get('/reports/:report', ({ response }) => response(200, ''))
    .post('/sign-in', ({ response }) => response(204))
    // @ts-expect-error: the types know `role` needs `caller`.
    .get('/plain', { caller: false, role: 'admin' }, ({ response }) => response(200, ''));

  assert.throws(
    () => serve(needing, [routes]),
    /GET \/plain: "role" needs caller, which this route turns off/,
  );
});
