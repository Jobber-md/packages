import assert from 'node:assert/strict';
import { test } from 'node:test';

import * as z from 'zod';

import { defineContract } from '@jobber-space/api';
import { Api, Refusal } from '@jobber-space/api/server';

import { at, bills, itemsModule, makeApp } from './app-fixtures.ts';

/* What `.on` takes: a request's hooks at their place in the chain, and the whole app's. */

test('on: report sees every report of the app’s requests, wherever it is hooked', async () => {
  const seen: string[] = [];
  const strict = new Api({ name: 'bills', contract: bills }).get('/bills/:bill', ({ params }) => {
    if (params.bill === 'b2') {
      // A code the operation doesn't declare: answered by its status, and reported.
      throw new Refusal({ status: 410, code: 'bills.gone' });
    }

    throw new Error('the ledger is down');
  });
  const app = makeApp()
    .use(strict)
    .on('report', ({ report, id }) => {
      seen.push(`${id}: ${report.kind}`);
    });

  assert.equal(
    (await app.fetch(at('/api/bills/b2', { headers: { 'x-request-id': 'gw-9' } }))).status,
    410,
  );
  assert.equal(
    (await app.fetch(at('/api/bills/b1', { headers: { 'x-request-id': 'gw-10' } }))).status,
    500,
  );
  assert.deepEqual(seen, ['gw-9: undeclared', 'gw-10: error']);
});

test('on: request and response hooks at their place, one that answers, one that replaces', async () => {
  const seen: string[] = [];
  const app = makeApp()
    .on('request', ({ request, id, ip }) => {
      seen.push(`request ${new URL(request.url).pathname} ${id} ${ip}`);
    })
    .on('request', ({ request }) =>
      request.headers.has('x-closed') ? new Response('closed', { status: 503 }) : undefined,
    )
    .use(itemsModule())
    .on('response', ({ response, ms, id }) => {
      assert.ok(ms >= 0);
      seen.push(`response ${response.status} ${id}`);
    })
    .on('response', ({ response }) =>
      response.status === 404 ? new Response('gone', { status: 410 }) : undefined,
    );

  await app.fetch(at('/api/items', { headers: { 'x-request-id': 'gw-1' } }), {
    ip: '203.0.113.7',
  });
  assert.deepEqual(seen, ['request /api/items gw-1 203.0.113.7', 'response 200 gw-1']);

  // A hook before the module answers: the hooks after it see nothing.
  const closed = await app.fetch(at('/api/items', { headers: { 'x-closed': '1' } }));

  assert.equal(closed.status, 503);
  assert.equal(seen.length, 3);
  assert.equal((await app.fetch(at('/api/nowhere'))).status, 410);
});

test('on: a hook refuses with fail, by the app’s code and text; what else it returns is no answer', async () => {
  const cache = new Map<string, number>();
  const app = makeApp()
    // An arrow that returns a `Map` by chance: no answer.
    .on('request', ({ request }) => cache.set(new URL(request.url).pathname, 1) as never)
    .on('request', ({ request, fail }) => {
      if (request.headers.has('x-closed')) {
        return fail(503, 'errors.maintenance', {
          values: { time: '10:00' },
          headers: { 'retry-after': '60' },
        });
      }
    })
    .use(itemsModule())
    .on('response', ({ response, fail }) =>
      response.status === 201 ? fail(409, 'errors.too-late') : undefined,
    );

  assert.equal((await app.fetch(at('/api/items'))).status, 200);
  assert.equal(cache.get('/api/items'), 1);

  const closed = await app.fetch(at('/api/items', { headers: { 'x-closed': '1' } }));

  assert.equal(closed.status, 503);
  assert.equal(closed.headers.get('retry-after'), '60');
  assert.match(closed.headers.get('content-type') ?? '', /application\/problem\+json/);
  assert.deepEqual(
    { code: (await closed.clone().json()).code, detail: (await closed.json()).detail },
    { code: 'errors.maintenance', detail: 'Back at 10:00' },
  );

  // After the module answered, a refusal replaces its answer.
  const late = await app.fetch(
    at('/api/items', {
      method: 'POST',
      body: JSON.stringify({ name: 'pen' }),
      headers: { 'content-type': 'application/json' },
    }),
  );

  assert.equal(late.status, 409);
  assert.equal((await late.json()).code, 'errors.too-late');
});

test('on: error sees every unexpected error, a handler’s or an around’s, wherever it is hooked', async () => {
  const errors: string[] = [];
  const failing = new Api({ name: 'bills', contract: bills }).get('/bills/:bill', () => {
    throw new Error('the ledger is down');
  });
  const app = makeApp()
    .use({
      name: 'gate',
      around: async (request, next) => {
        if (request.headers.has('x-broken')) {
          throw new Error('the gate broke');
        }

        return next();
      },
    })
    .use(failing)
    .on('error', ({ error, id }) => {
      errors.push(`${id}: ${(error as Error).message}`);
    })
    .on('error', () => {
      throw new Error('a hook of its own that fails changes nothing');
    });

  const ledger = await app.fetch(at('/api/bills/b1', { headers: { 'x-request-id': 'gw-1' } }));

  assert.equal(ledger.status, 500);
  await app.fetch(at('/api/items', { headers: { 'x-request-id': 'gw-2', 'x-broken': '1' } }));
  assert.deepEqual(errors, ['gw-1: the ledger is down', 'gw-2: the gate broke']);
});

test('on: every hook knows the operation its request goes to, before any runs', async () => {
  const seen: string[] = [];
  const admin = defineContract([
    {
      method: 'GET',
      path: '/admin/stats',
      response: { 200: z.number() },
    },
  ]);
  const stats = new Api({ name: 'admin', contract: admin }).get('/admin/stats', ({ response }) =>
    response(200, 42),
  );
  const app = makeApp()
    .on('request', ({ entry, request, fail }) => {
      seen.push(`${request.method} ${entry?.address ?? 'none'}`);

      // The app's rule, by the operation's address.
      if (entry?.path.startsWith('/admin/') && !request.headers.has('x-staff')) {
        return fail(403, 'errors.staff-only');
      }
    })
    .use(itemsModule())
    .use(stats);

  assert.equal((await app.fetch(at('/api/items'))).status, 200);
  assert.equal((await app.fetch(at('/api/admin/stats'))).status, 403);
  assert.equal(
    (await app.fetch(at('/api/admin/stats', { headers: { 'x-staff': '1' } }))).status,
    200,
  );
  assert.equal((await app.fetch(at('/api/items', { method: 'DELETE' }))).status, 405);
  assert.equal((await app.fetch(at('/api/nowhere'))).status, 404);
  assert.deepEqual(seen, [
    'GET GET /items',
    'GET GET /admin/stats',
    'GET GET /admin/stats',
    // An address by a method it doesn't take, or no address: no operation.
    'DELETE none',
    'GET none',
  ]);
});
