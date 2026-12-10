import assert from 'node:assert/strict';
import { test } from 'node:test';

import * as z from 'zod';

import { defineContract } from '@jobber-space/api';
import { Api } from '@jobber-space/api/app';
import {
  cacheControl,
  middleware,
  rateLimiter,
  Refusal,
  timeout,
  wrap,
} from '@jobber-space/api/server';
import type { MiddlewareInput } from '@jobber-space/api/server';

import { serve } from './fixtures.ts';

/* Middleware: what a module runs before its routes, and a route before its handler. */

const pages = defineContract([
  { method: 'GET', path: '/home', response: { 200: z.string() } },
  {
    method: 'GET',
    path: '/pages/:page',
    response: { 200: z.string(), 404: 'pages.not-found' },
  },
]);

const notes = defineContract([
  {
    method: 'POST',
    path: '/notes/:note',
    params: z.object({ note: z.coerce.number().int() }),
    body: z.object({ text: z.string().min(1) }),
    response: { 201: z.object({ note: z.number(), text: z.string(), by: z.string() }) },
  },
]);

const account = defineContract([
  {
    method: 'POST',
    path: '/sign-in',
    body: z.object({ email: z.string().optional() }),
    response: { 204: null, 429: 'errors.too-many' },
  },
  {
    method: 'GET',
    path: '/reports',
    response: { 200: z.array(z.string()), 429: 'errors.too-many' },
  },
  {
    method: 'GET',
    path: '/reports/:report',
    response: { 200: z.string(), 429: 'errors.too-many' },
  },
]);

const billing = defineContract([
  {
    method: 'GET',
    path: '/invoices',
    response: { 200: z.array(z.string()), 429: 'errors.too-many' },
  },
]);

/** The errors every operation may answer: a request its schemas refuse, one without a caller. */
const common = { 400: 'errors.validation', 401: 'errors.session-required' } as const;

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** An answer made a while after a time limit's 20 ms. */
const slow = async <T>(answer: () => T) => {
  await pause(200);

  return answer();
};

/** What a middleware does, not made by `middleware`: nothing would run it. */
const bare = ({ request }: MiddlewareInput) => ({ caller: request.headers.get('authorization') });

const at = (path: string, init: RequestInit = {}) =>
  new Request(`http://api.example.com${path}`, init);

const as = (who: string, path: string) => at(path, { headers: { authorization: who } });

const signInAt = (email?: string) =>
  at('/sign-in', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(email === undefined ? {} : { email }),
  });

/** Who asks, by the `Authorization` header, and how many requests a minute they may make. */
const auth = middleware(({ request }) => {
  const id = request.headers.get('authorization');

  if (!id) {
    throw new Refusal({ status: 401 });
  }

  return { caller: { id, rate: id === 'ana' ? 3 : 100 } };
});

test('middleware: each adds what it returns to the input of all after it, in their order, the handler’s too', async () => {
  const order: string[] = [];
  const signIn = middleware(({ request }) => {
    order.push('caller');

    return { caller: request.headers.get('authorization') ?? 'anyone' };
  });
  const giveRole = middleware(({ caller }: MiddlewareInput & { caller: string }) => {
    order.push(`role of ${caller}`);

    return { role: caller === 'ana' ? 'admin' : 'guest' };
  });
  // One that returns nothing adds nothing, and the next goes on.
  const look = middleware(
    ({ caller, role }: MiddlewareInput & { caller: string; role: string }) => {
      order.push(`route sees ${caller} as ${role}`);
    },
  );
  const module = new Api({ name: 'pages', contract: pages })
    .use(signIn)
    .use(giveRole)
    .get('/home', look, ({ caller, role, response }) => {
      order.push('handler');

      return response(200, `${caller} as ${role}`);
    })
    .get('/pages/:page', ({ response }) => response(200, 'page'));
  const { server } = serve([module]);

  assert.equal(await (await server.fetch(as('ana', '/home'))).text(), '"ana as admin"');
  assert.deepEqual(order, ['caller', 'role of ana', 'route sees ana as admin', 'handler']);
});

test('middleware: a module’s runs before the request is checked, a route’s own after it, with its checked parts', async () => {
  const seen: unknown[] = [];
  const signedIn = middleware((input) => {
    // The request's parts aren't checked yet: a caller is refused before what they sent is.
    seen.push(['module', 'body' in input]);

    const by = input.request.headers.get('authorization');

    if (!by) {
      throw new Refusal({ status: 401 });
    }

    return { by };
  });
  const module = new Api({ name: 'notes', contract: notes }).use(signedIn).post(
    '/notes/:note',
    // Typed by the route: its checked parts, and what the module's middleware added.
    middleware(({ params, body, by }) => {
      seen.push(['route', params.note, body.text, by]);
    }),
    ({ params, body, by, response }) => response(201, { note: params.note, text: body.text, by }),
  );
  const { server } = serve([module], { common });
  const post = (path: string, body: unknown, who?: string) =>
    server.fetch(
      at(path, {
        method: 'POST',
        headers: { 'content-type': 'application/json', ...(who && { authorization: who }) },
        body: JSON.stringify(body),
      }),
    );

  // Nobody signed in, and nothing right sent: the 401 first.
  assert.equal((await post('/notes/7', { text: '' })).status, 401);
  assert.deepEqual(seen, [['module', false]]);

  // Signed in, a body its schema refuses: a 400, and the route's own never runs.
  seen.length = 0;
  assert.equal((await post('/notes/7', { text: '' }, 'ana')).status, 400);
  assert.deepEqual(seen, [['module', false]]);

  // The route's own reads the params as their schema gives them: a number.
  seen.length = 0;

  const created = await post('/notes/7', { text: 'Buy milk' }, 'ana');

  assert.equal(created.status, 201);
  assert.deepEqual(await created.json(), { note: 7, text: 'Buy milk', by: 'ana' });
  assert.deepEqual(seen, [
    ['module', false],
    ['route', 7, 'Buy milk', 'ana'],
  ]);
});

test('middleware: `.use` reaches only the routes written after it', async () => {
  const reached: string[] = [];
  const mark = middleware(({ entry }) => {
    reached.push(entry.address);

    return { marked: true };
  });
  const module = new Api({ name: 'pages', contract: pages })
    .get('/home', (input) => input.response(200, 'marked' in input ? 'marked' : 'plain'))
    .use(mark)
    .get('/pages/:page', ({ marked, response }) => response(200, marked ? 'marked' : 'plain'));
  const { server } = serve([module]);

  assert.equal(await (await server.fetch(at('/home'))).text(), '"plain"');
  assert.deepEqual(reached, []);
  assert.equal(await (await server.fetch(at('/pages/p1'))).text(), '"marked"');
  assert.deepEqual(reached, ['GET /pages/:page']);
});

test('wrap: around everything after it, which may answer for it; a refusal after it comes back as a response', async () => {
  const order: string[] = [];
  const around = wrap(async ({ entry }, next) => {
    order.push(`into ${entry.address}`);

    const response = await next();

    order.push(`out of ${entry.address}: ${String(response.status)}`);

    const headers = new Headers(response.headers);

    headers.set('x-wrapped', 'yes');

    return new Response(response.body, { status: response.status, headers });
  });
  // One that answers by itself: nothing after it runs.
  const closed = wrap(async ({ request }, next) =>
    request.headers.has('x-closed') ? new Response('Closed', { status: 503 }) : next(),
  );
  const module = new Api({ name: 'pages', contract: pages })
    .use(around)
    .use(closed)
    .use(auth)
    .get('/home', ({ response }) => {
      order.push('handler');

      return response(200, 'home');
    })
    .get('/pages/:page', ({ params, response, fail }) =>
      params.page === 'p1' ? response(200, 'page') : fail(404, 'pages.not-found'),
    );
  const { server } = serve([module], { common });

  // A middleware's refusal, as the operation answers it.
  const refused = await server.fetch(at('/home'));

  assert.equal(refused.status, 401);
  assert.equal(refused.headers.get('x-wrapped'), 'yes');
  assert.equal((await refused.json()).code, 'errors.session-required');
  assert.deepEqual(order, ['into GET /home', 'out of GET /home: 401']);

  // A handler's.
  order.length = 0;

  const missing = await server.fetch(as('ana', '/pages/p2'));

  assert.equal(missing.status, 404);
  assert.equal((await missing.json()).code, 'pages.not-found');
  assert.deepEqual(order, ['into GET /pages/:page', 'out of GET /pages/:page: 404']);

  order.length = 0;

  const shut = await server.fetch(
    at('/home', { headers: { authorization: 'ana', 'x-closed': 'yes' } }),
  );

  assert.equal(shut.status, 503);
  assert.equal(await shut.text(), 'Closed');
  assert.deepEqual(order, ['into GET /home', 'out of GET /home: 503']);

  order.length = 0;
  assert.equal((await server.fetch(as('ana', '/home'))).status, 200);
  assert.deepEqual(order, ['into GET /home', 'handler', 'out of GET /home: 200']);
});

test('timeout: an operation that takes longer is a 504 by its status’s code, a route’s or a module’s', async () => {
  const module = new Api({ name: 'pages', contract: pages })
    // The module's, beside the route's own, which is shorter.
    .use(timeout(1000))
    .get('/home', timeout(20), ({ response }) => slow(() => response(200, 'late')))
    .get('/pages/:page', async ({ response }) => {
      await pause(5);

      return response(200, 'in time');
    });
  const timed = new Api({ name: 'billing', contract: billing })
    .use(timeout(20))
    .get('/invoices', ({ response }) => slow(() => response(200, [])));
  const { server } = serve([module, timed], { statusCodes: { 504: 'errors.timeout' } });
  const late = await server.fetch(at('/home'));

  assert.equal(late.status, 504);
  assert.equal((await late.json()).code, 'errors.timeout');
  assert.equal(await (await server.fetch(at('/pages/p1'))).text(), '"in time"');
  assert.equal((await server.fetch(at('/invoices'))).status, 504);
});

test('cacheControl: a success kept as it says, unless its handler said otherwise; a refusal never', async () => {
  const module = new Api({ name: 'pages', contract: pages })
    .get('/home', cacheControl('public, max-age=300'), ({ responseHeaders, response }) => {
      responseHeaders.set('cache-control', 'no-store');

      return response(200, 'home');
    })
    .get('/pages/:page', cacheControl('private, max-age=60'), ({ params, response, fail }) =>
      params.page === 'p1' ? response(200, 'page') : fail(404, 'pages.not-found'),
    );
  const { server } = serve([module]);
  const found = await server.fetch(at('/pages/p1'));
  const missing = await server.fetch(at('/pages/p2'));

  assert.equal(found.headers.get('cache-control'), 'private, max-age=60');
  assert.equal(missing.status, 404);
  assert.equal(missing.headers.get('cache-control'), null);
  assert.equal((await server.fetch(at('/home'))).headers.get('cache-control'), 'no-store');
});

test('rateLimit: by address and by the checked body, the standing on every answer, a 429 once over', async () => {
  const handled: string[] = [];
  const rateLimit = rateLimiter({
    refusal: ({ limit, availableAt }) => ({
      values: { limit },
      details: [{ availableAt: new Date(availableAt).toISOString() }],
    }),
  });
  const module = new Api({ name: 'account', contract: account })
    .post(
      '/sign-in',
      rateLimit([
        { limit: 2, windowMs: 60_000 },
        { limit: 1, windowMs: 60_000, key: ({ body }) => body.email?.toLowerCase() },
      ]),
      ({ body, response }) => {
        handled.push(body.email ?? '');

        return response(204);
      },
    )
    .get('/reports', ({ response }) => response(200, []))
    .get('/reports/:report', ({ response }) => response(200, 'report'));
  const { server } = serve([module]);
  const signIn = (email?: string) => server.fetch(signInAt(email), { ip: '203.0.113.7' });
  const first = await signIn('Ana@example.com');

  assert.equal(first.status, 204);
  // The nearest limit: the account's, one a minute.
  assert.equal(first.headers.get('ratelimit-limit'), '1');
  assert.equal(first.headers.get('ratelimit-remaining'), '0');
  assert.equal(first.headers.get('ratelimit-reset'), '60');

  // The same account, however written: over its limit, refused as the app's `refusal` says.
  const again = await signIn('ana@example.com');
  const problem = await again.json();

  assert.equal(again.status, 429);
  assert.equal(problem.code, 'errors.too-many');
  assert.ok(Date.parse(problem.details[0].availableAt) > Date.now());
  assert.equal(again.headers.get('retry-after'), '60');
  assert.equal(again.headers.get('ratelimit-remaining'), '0');

  // Without an email the account's limit doesn't count it; the address's, two a minute, does.
  const third = await signIn();

  assert.equal(third.status, 429);
  assert.equal(third.headers.get('ratelimit-limit'), '2');
  assert.deepEqual(handled, ['Ana@example.com']);
});

test('rateLimit: a limit without a name counts at its route alone, by the address or what its key reads', async () => {
  const rateLimit = rateLimiter();
  const once = { limit: 1, windowMs: 60_000 };
  const module = new Api({ name: 'account', contract: account })
    .post('/sign-in', rateLimit([once]), ({ response }) => response(204))
    .get('/reports', rateLimit([once]), ({ response }) => response(200, []))
    .get(
      '/reports/:report',
      rateLimit([{ ...once, key: ({ params }) => params.report }]),
      ({ response }) => response(200, 'report'),
    );
  const { server } = serve([module]);
  const ask = (request: Request) => server.fetch(request, { ip: '203.0.113.7' });

  assert.equal((await ask(at('/reports'))).status, 200);

  const over = await ask(at('/reports'));

  assert.equal(over.status, 429);
  // Its code, the only one the operation has at 429, with the limit and the wait as its values.
  assert.equal((await over.json()).code, 'errors.too-many');

  // The same address, the same limit in the same place, another route: its own counter.
  assert.equal((await ask(signInAt())).status, 204);

  // By the report asked for, whoever asks.
  assert.equal((await ask(at('/reports/r1'))).status, 200);
  assert.equal((await ask(at('/reports/r1'))).status, 429);
  assert.equal((await server.fetch(at('/reports/r2'), { ip: '198.51.100.4' })).status, 200);
});

test('rateLimit: limits of one name share their counters, across routes and modules', async () => {
  const rateLimit = rateLimiter();
  // Each module says its own, of one name: the counters are the name's, in the limiter's store.
  const perCaller = () =>
    rateLimit<{ caller: { id: string; rate: number } }>([
      {
        name: 'caller',
        limit: ({ caller }) => caller.rate,
        windowMs: 60_000,
        key: ({ caller }) => caller.id,
      },
    ]);
  const reports = new Api({ name: 'account', contract: account })
    .use(auth)
    .use(perCaller())
    .post('/sign-in', ({ response }) => response(204))
    .get('/reports', ({ response }) => response(200, []))
    .get('/reports/:report', ({ response }) => response(200, 'report'));
  const invoices = new Api({ name: 'billing', contract: billing })
    .use(auth)
    .use(perCaller())
    .get('/invoices', ({ response }) => response(200, []));
  const { server } = serve([reports, invoices], { common });
  const ask = (who: string, path: string) => server.fetch(as(who, path), { ip: '203.0.113.7' });

  // Ana asks three times a minute, wherever she asks.
  const first = await ask('ana', '/reports');

  assert.equal(first.status, 200);
  assert.equal(first.headers.get('ratelimit-limit'), '3');
  assert.equal(first.headers.get('ratelimit-remaining'), '2');
  assert.equal((await ask('ana', '/reports/r1')).status, 200);
  assert.equal((await ask('ana', '/invoices')).status, 200);
  assert.equal((await ask('ana', '/invoices')).status, 429);
  assert.equal((await ask('ana', '/reports')).status, 429);

  // Another caller has a counter of their own.
  assert.equal((await ask('bob', '/invoices')).status, 200);
});

test('rateLimit: a route’s own counts once the request is checked; a body it refuses counts nothing', async () => {
  const rateLimit = rateLimiter();
  const module = new Api({ name: 'account', contract: account })
    .post(
      '/sign-in',
      rateLimit([{ limit: 1, windowMs: 60_000, key: ({ body }) => body.email }]),
      ({ response }) => response(204),
    )
    .get('/reports', ({ response }) => response(200, []))
    .get('/reports/:report', ({ response }) => response(200, 'report'));
  const { server } = serve([module]);
  // A form posted as text: a 415 before any limit.
  const plain = () =>
    server.fetch(at('/sign-in', { method: 'POST', body: '{"email":"kim@example.com"}' }), {
      ip: '203.0.113.7',
    });

  assert.equal((await plain()).status, 415);
  assert.equal((await plain()).status, 415);
  assert.equal(
    (await server.fetch(signInAt('kim@example.com'), { ip: '203.0.113.7' })).status,
    204,
  );
});

test('a module refuses what isn’t a middleware, at `.use` and at a route', () => {
  const module = new Api({ name: 'pages', contract: pages });

  // @ts-expect-error: a middleware is made by `middleware` or `wrap`.
  assert.throws(() => module.use(bare), /Not a middleware/);
  assert.throws(
    // @ts-expect-error: the same at a route.
    () => module.get('/home', bare, ({ response }) => response(200, 'home')),
    /Not a middleware/,
  );
  assert.throws(
    // @ts-expect-error: a route ends with its handler.
    () => module.get('/pages/:page', ({ response }) => response(200, 'page'), timeout(20)),
    /a route ends with its handler/,
  );
});
