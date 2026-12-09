import assert from 'node:assert/strict';
import { test } from 'node:test';

import * as z from 'zod';

import { defineMeta } from '@jobber-space/api';
import {
  cacheControl,
  defineContext,
  rateLimit,
  rateLimiter,
  Refusal,
  timeout,
} from '@jobber-space/api/server';
import type { Macro } from '@jobber-space/api/server';

import { serve } from './fixtures.ts';

/* Macros: what an operation's meta asks of it, by key, around its context and handler. */

const definers = defineMeta(
  z.object({
    timeoutMs: z.number().optional(),
    cache: z.string().optional(),
    rateLimit: z.enum(['sign-in']).optional(),
    trace: z.boolean().optional(),
  }),
);

const ops = definers.defineContract([
  { method: 'GET', path: '/slow', meta: { timeoutMs: 20 }, response: { 200: z.string() } },
  { method: 'GET', path: '/quick', meta: { timeoutMs: 1000 }, response: { 200: z.string() } },
  {
    method: 'GET',
    path: '/reports/:report',
    meta: { cache: 'private, max-age=60' },
    response: { 200: z.string(), 404: 'reports.not-found' },
  },
  {
    method: 'POST',
    path: '/sign-in',
    meta: { rateLimit: 'sign-in' },
    body: z.object({ email: z.string() }).optional(),
    response: { 204: null, 429: 'errors.too-many' },
  },
  { method: 'GET', path: '/plain', response: { 200: z.string() } },
  { method: 'GET', path: '/traced', meta: { trace: true }, response: { 200: z.string() } },
]);

const api = definers.defineContracts([ops]);

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const at = (path: string, init: RequestInit = {}) =>
  new Request(`http://api.example.com${path}`, init);

function app(macros: object, appMacros: object = {}) {
  const reached: string[] = [];
  const emails: string[] = [];
  const context = defineContext(api, {
    context: (_request, entry) => {
      reached.push(entry.address);

      return {};
    },
    macros,
  });
  const { server } = serve(
    context,
    [
      context
        .routes(ops)
        .get('/slow', async ({ response }) => {
          await pause(200);

          return response(200, 'late');
        })
        .get('/quick', ({ response }) => response(200, 'in time'))
        .get('/reports/:report', ({ params, response, fail }) =>
          params.report === 'r1' ? response(200, 'report') : fail(404, 'reports.not-found'),
        )
        .post('/sign-in', ({ body, response }) => {
          emails.push(body?.email ?? '');

          return response(204);
        })
        .get('/plain', ({ response }) => response(200, 'plain'))
        .get('/traced', ({ response }) => response(200, 'traced')),
    ],
    { statusCodes: { 504: 'errors.timeout' }, macros: appMacros },
  );

  return { server, reached, emails };
}

test('timeout: an operation that takes longer is a 504 by its status’s code; one in time answers', async () => {
  const { server } = app({ timeoutMs: timeout() });
  const slow = await server.fetch(at('/slow'));

  assert.equal(slow.status, 504);
  assert.equal((await slow.json()).code, 'errors.timeout');
  assert.equal(await (await server.fetch(at('/quick'))).text(), '"in time"');
});

test('cacheControl: a success kept as its meta says; a refusal never', async () => {
  const { server } = app({ cache: cacheControl() });
  const found = await server.fetch(at('/reports/r1'));
  const missing = await server.fetch(at('/reports/r2'));

  assert.equal(found.headers.get('cache-control'), 'private, max-age=60');
  assert.equal(missing.status, 404);
  assert.equal(missing.headers.get('cache-control'), null);
  // An operation whose meta says nothing has none.
  assert.equal((await server.fetch(at('/plain'))).headers.get('cache-control'), null);
});

test('rateLimit: counted by address before the context, the standing on every answer, a 429 once over', async () => {
  const limits = rateLimiter();
  const { server, reached } = app({
    rateLimit: rateLimit(limits, { 'sign-in': { ip: { limit: 2, ttlMs: 60_000 } } }),
  });
  const signIn = () => server.fetch(at('/sign-in', { method: 'POST' }), { ip: '203.0.113.7' });
  const first = await signIn();
  const second = await signIn();
  const third = await signIn();

  assert.deepEqual(
    [first, second].map((answer) => [answer.status, answer.headers.get('ratelimit-remaining')]),
    [
      [204, '1'],
      [204, '0'],
    ],
  );
  assert.equal(first.headers.get('ratelimit-limit'), '2');
  assert.equal(third.status, 429);
  assert.equal(third.headers.get('ratelimit-remaining'), '0');
  assert.ok(Number(third.headers.get('retry-after')) > 0);
  assert.equal((await third.json()).code, 'errors.too-many');
  // The refused request never reached the context.
  assert.equal(reached.length, 2);
});

test('rateLimit: by a value of the body, read once before the context, the same the handler gets', async () => {
  const limits = rateLimiter({
    refusal: ({ limit, availableAt }) => ({
      values: { limit },
      details: [{ availableAt: new Date(availableAt).toISOString() }],
    }),
  });
  const { server, reached, emails } = app({
    rateLimit: rateLimit(limits, {
      'sign-in': {
        ip: { limit: 10, ttlMs: 60_000 },
        by: {
          limit: 1,
          ttlMs: 60_000,
          value: async ({ body }) => ((await body()) as { email?: string } | undefined)?.email,
        },
      },
    }),
  });
  const signIn = (email?: string) =>
    server.fetch(
      at('/sign-in', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        ...(email !== undefined && { body: JSON.stringify({ email }) }),
      }),
      { ip: '203.0.113.7' },
    );

  assert.equal((await signIn('ana@example.com')).status, 204);
  assert.deepEqual(emails, ['ana@example.com']);

  const again = await signIn('ana@example.com');
  const problem = await again.json();

  assert.equal(again.status, 429);
  assert.ok(Date.parse(problem.details[0].availableAt) > Date.now());
  assert.equal(again.headers.get('retry-after'), '60');
  assert.equal((await signIn('bob@example.com')).status, 204);
  // None of its value: counted by its address alone.
  assert.equal((await signIn()).status, 204);
  assert.equal(reached.length, 3);

  // A body it can't read is the operation's refusal, before the context.
  const plain = await server.fetch(
    at('/sign-in', { method: 'POST', body: '{"email":"kim@example.com"}' }),
    { ip: '203.0.113.7' },
  );

  assert.equal(plain.status, 415);
  assert.equal(reached.length, 3);
});

test("macros: the app's for every module, a context's under a key over them, in their order, before the context", async () => {
  const order: string[] = [];
  const tracing =
    (name: string): Macro<boolean> =>
    async (_on, { entry, next }) => {
      order.push(`${name} ${entry.address}`);

      return next();
    };
  const refusing: Macro<number> = async () => {
    throw new Refusal({ status: 503 });
  };
  const { server, reached } = app(
    { trace: tracing('module') },
    { trace: tracing('app'), timeoutMs: refusing },
  );

  // The app's macro under `timeoutMs` runs where the module gives none, and refuses before the context.
  assert.equal((await server.fetch(at('/quick'))).status, 503);
  assert.deepEqual(reached, []);

  // Under `trace` the module's wins; an operation whose meta doesn't say it runs none.
  await server.fetch(at('/traced'));
  await server.fetch(at('/plain'));
  assert.deepEqual(order, ['module GET /traced']);
});
