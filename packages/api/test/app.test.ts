import assert from 'node:assert/strict';
import { test } from 'node:test';

import * as z from 'zod';

import { defineContract } from '@jobber-space/api';
import {
  Api,
  cors,
  defineApp,
  health,
  exchangeOf,
  middleware,
  Refusal,
} from '@jobber-space/api/server';
import type { AppOptions, Module, ApiOptions, Report } from '@jobber-space/api/server';

/* An app of two modules, each its own API: invented resources, invented data. */

const items = defineContract([
  { method: 'GET', path: '/items', response: { 200: z.array(z.string()), 403: 'items.forbidden' } },
  {
    method: 'POST',
    path: '/items',
    body: z.object({ name: z.string().max(3, 'errors.too-long') }),
    response: { 201: z.string() },
  },
]);

const bills = defineContract([
  {
    method: 'GET',
    path: '/bills/:bill',
    response: { 200: z.string(), 404: 'bills.not-found' },
  },
]);

const texts: Readonly<Record<string, string>> = {
  'errors.not-found': 'Nothing here',
  'errors.validation': 'Check the fields',
  'errors.too-long': 'At most 3 letters',
  'http-500': 'Something went wrong',
  'errors.maintenance': 'Back at {time}',
};

const appTranslate = (
  key: string,
  _request?: Request,
  values?: Readonly<Record<string, unknown>>,
) => (texts[key] ?? key).replace(/\{(\w+)\}/g, (_, name: string) => String(values?.[name]));

/** Who asked: the request's id, as the app gave it. */
const asker = middleware(({ request }) => ({ id: exchangeOf(request).id }));

/** The items module: its own common errors, and who asked at every route. */
function itemsModule(log: string[] = [], options: ApiOptions = {}): Module {
  return new Api({
    name: 'items',
    contract: items,
    common: { 400: 'errors.validation' },
    ...options,
    start: () => {
      log.push('items started');
    },
    stop: () => {
      log.push('items stopped');
    },
  })
    .use(asker)
    .get('/items', ({ response, id }) => response(200, [id]))
    .post('/items', ({ body, response }) => response(201, body.name));
}

function billsModule(log: string[] = []): Module {
  return new Api({
    name: 'bills',
    contract: bills,
    start: () => {
      log.push('bills started');
    },
    stop: () => {
      log.push('bills stopped');
    },
  }).get('/bills/:bill', ({ params, fail, response }) =>
    params.bill === 'b1' ? response(200, 'paid') : fail(404, 'bills.not-found'),
  );
}

const makeApp = (options: AppOptions = {}) =>
  defineApp({
    prefix: '/api',
    translate: appTranslate,
    statusCodes: { 404: 'errors.not-found' },
    ...options,
  });

const at = (path: string, init: RequestInit = {}) =>
  new Request(`http://api.example.com${path}`, init);

test('each request goes to the module whose routes have its path, under the app’s prefix', async () => {
  const app = makeApp().use(itemsModule()).use(billsModule());
  const list = await app.fetch(at('/api/items', { headers: { 'x-request-id': 'gw-1' } }));

  // The module's middleware knows the id the app gave: one id for the whole request.
  assert.deepEqual(await list.json(), ['gw-1']);
  assert.equal(list.headers.get('x-request-id'), 'gw-1');
  assert.equal(list.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(await (await app.fetch(at('/api/bills/b1'))).json(), 'paid');

  // An address no module has: the app's code for it, in the app's words.
  const nowhere = await app.fetch(at('/api/nowhere'));

  assert.equal(nowhere.status, 404);
  assert.deepEqual(await nowhere.json(), {
    type: 'about:blank',
    title: 'Not Found',
    status: 404,
    detail: 'Nothing here',
    code: 'errors.not-found',
  });
  assert.match(nowhere.headers.get('x-request-id') ?? '', /^[\da-f-]{36}$/);
  assert.equal((await app.fetch(at('/items'))).status, 404);
});

test("a module takes the app's texts and problem where it gives none", async () => {
  const app = makeApp().use(
    itemsModule([], {
      // Its own problem wins over the app's.
      problem: (problem) => ({ ...problem, module: 'items' }),
    }),
  );
  const invalid = await app.fetch(
    at('/api/items', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: 'Basket' }),
    }),
  );
  const body = await invalid.json();

  assert.equal(invalid.status, 400);
  assert.equal(body.detail, 'At most 3 letters');
  assert.deepEqual(body.fields, { name: ['At most 3 letters'] });
  assert.equal(body.module, 'items');
});

test('two modules of one name, or two that share a path, refuse to join', () => {
  assert.throws(() => makeApp().use(itemsModule()).use(itemsModule()), /a module "items" already/);

  const lookalike = defineContract([
    { method: 'POST', path: '/bills/:id', response: { 204: null } },
  ]);
  const payments = new Api({ name: 'payments', contract: lookalike }).post(
    '/bills/:id',
    ({ response }) => response(204),
  );

  assert.throws(
    () => makeApp().use(billsModule()).use(payments),
    /POST \/bills\/:id of "payments" and GET \/bills\/:bill of "bills" may be one address/,
  );
});

test('a middleware of the module reaches only the routes written after it', async () => {
  const notes = defineContract([
    { method: 'GET', path: '/notes', response: { 200: z.array(z.string()) } },
    {
      method: 'POST',
      path: '/notes',
      body: z.object({ text: z.string() }),
      response: { 201: z.string() },
    },
  ]);
  const signIn = middleware(({ request }) => {
    const user = request.headers.get('authorization')?.replace('Bearer ', '');

    if (!user) {
      throw new Refusal({ status: 401 });
    }

    return { user };
  });
  const module = new Api({
    name: 'notes',
    contract: notes,
    common: { 401: 'errors.session-required' },
  })
    // Written before the sign-in, the list is open, and knows no user.
    // @ts-expect-error: `user` is added after this route.
    .get('/notes', ({ response, user }) => response(200, [String(user)]))
    .use(signIn)
    .post('/notes', ({ body, response, user }) => response(201, `${user}: ${body.text}`));
  const app = makeApp().use(module);
  const add = (headers: Record<string, string>) =>
    app.fetch(
      at('/api/notes', {
        method: 'POST',
        headers: { 'content-type': 'application/json', ...headers },
        body: JSON.stringify({ text: 'hello' }),
      }),
    );

  assert.deepEqual(await (await app.fetch(at('/api/notes'))).json(), ['undefined']);

  const refused = await add({});

  assert.equal(refused.status, 401);
  assert.equal((await refused.json()).code, 'errors.session-required');
  assert.equal(await (await add({ authorization: 'Bearer ana' })).json(), 'ana: hello');
});

test('a route outside the contract, or a second one, throws as it is written; an operation without one, as the app joins it', () => {
  const notes = defineContract([
    { method: 'GET', path: '/notes', response: { 200: z.array(z.string()) } },
    { method: 'DELETE', path: '/notes/:note', response: { 204: null } },
  ]);
  const list = () =>
    new Api({ name: 'notes', contract: notes }).get('/notes', ({ response }) => response(200, []));

  assert.throws(
    // @ts-expect-error: the contract has no such operation.
    () => list().post('/notes', ({ response }) => response(201)),
    /POST \/notes isn't in the contract of "notes"/,
  );
  assert.throws(
    () => list().get('/notes', ({ response }) => response(200, [])),
    /GET \/notes has two routes in "notes"/,
  );
  assert.throws(() => makeApp().use(list()), /DELETE \/notes\/:note of the contract has no route/);
  assert.doesNotThrow(() =>
    makeApp().use(list().delete('/notes/:note', ({ response }) => response(204))),
  );
});

test('a route is chosen segment by segment, an exact one first at each, however many params follow', async () => {
  const docs = defineContract([
    { method: 'GET', path: '/docs/drafts/:draft/:part', response: { 200: z.string() } },
    { method: 'GET', path: '/docs/:doc/steps/one', response: { 200: z.string() } },
    { method: 'GET', path: '/docs/drafts/latest', response: { 200: z.string() } },
    { method: 'GET', path: '/docs/:doc/history', response: { 200: z.string() } },
  ]);
  const app = makeApp().use(
    new Api({ name: 'docs', contract: docs })
      .get('/docs/:doc/steps/one', ({ params, response }) =>
        response(200, `steps of ${params.doc}`),
      )
      .get('/docs/drafts/:draft/:part', ({ params, response }) =>
        response(200, `${params.part} of draft ${params.draft}`),
      )
      .get('/docs/:doc/history', ({ params, response }) =>
        response(200, `history of ${params.doc}`),
      )
      .get('/docs/drafts/latest', ({ response }) => response(200, 'the latest draft')),
  );
  const answer = async (path: string) => (await app.fetch(at(`/api${path}`))).json();

  // `drafts` is exact where the other has a param: the draft's route, though it has two params.
  assert.equal(await answer('/docs/drafts/steps/one'), 'one of draft steps');
  assert.equal(await answer('/docs/d1/steps/one'), 'steps of d1');
  assert.equal(await answer('/docs/drafts/latest'), 'the latest draft');
  // The exact route has no such address: the one with a param answers it.
  assert.equal(await answer('/docs/drafts/history'), 'history of drafts');
});

test('two modules share no address where a param’s schema refuses the other’s exact segment', async () => {
  const person = z.object({ person: z.uuid() });
  const people = defineContract([
    { method: 'GET', path: '/people/:person', params: person, response: { 200: z.string() } },
    {
      method: 'GET',
      path: '/people/:person/notes/:note',
      params: z.object({ person: z.uuid(), note: z.uuid() }),
      response: { 200: z.string() },
    },
  ]);
  const presets = defineContract([
    { method: 'GET', path: '/people/export', response: { 200: z.string() } },
    { method: 'GET', path: '/people/presets/:preset/:size', response: { 200: z.string() } },
  ]);
  const peopleModule = new Api({ name: 'people', contract: people })
    .get('/people/:person', ({ response }) => response(200, 'a person'))
    .get('/people/:person/notes/:note', ({ response }) => response(200, 'a note'));
  const presetsModule = new Api({ name: 'presets', contract: presets })
    .get('/people/export', ({ response }) => response(200, 'everyone'))
    .get('/people/presets/:preset/:size', ({ params, response }) =>
      response(200, `${params.preset} at ${params.size}`),
    );
  const app = makeApp().use(peopleModule).use(presetsModule);
  const answer = async (path: string) => (await app.fetch(at(`/api${path}`))).json();

  assert.equal(await answer('/people/export'), 'everyone');
  assert.equal(await answer('/people/presets/notes/64'), 'notes at 64');
  assert.equal(await answer('/people/0b6c3f2e-8a4d-4c1e-9f7a-2d5b8e1c4a90'), 'a person');

  // Of any string, `:person` may be `export`: the second module would take that address.
  const anyone = defineContract([
    {
      method: 'GET',
      path: '/people/:person',
      params: z.object({ person: z.string() }),
      response: { 200: z.string() },
    },
  ]);
  const anyoneModule = new Api({ name: 'people', contract: anyone }).get(
    '/people/:person',
    ({ response }) => response(200, 'a person'),
  );

  assert.throws(
    () => makeApp().use(anyoneModule).use(presetsModule),
    /GET \/people\/export of "presets" and GET \/people\/:person of "people" may be one address/,
  );

  // A schema that validates asynchronously can't tell here.
  const later = defineContract([
    {
      method: 'GET',
      path: '/people/:person',
      params: z.object({ person: z.string().refine(async (value) => value.length === 36) }),
      response: { 200: z.string() },
    },
  ]);
  const laterModule = new Api({ name: 'people', contract: later }).get(
    '/people/:person',
    ({ response }) => response(200, 'a person'),
  );

  assert.throws(() => makeApp().use(laterModule).use(presetsModule), /may be one address/);
});

test('modules start in order and stop in reverse; none is added once the app started', async () => {
  const log: string[] = [];
  const app = makeApp().use(itemsModule(log)).use(billsModule(log));

  assert.equal(app.status, 'idle');
  await app.start();
  assert.equal(app.status, 'running');
  assert.throws(() => app.use(health()), /modules are added before it starts/);
  await assert.rejects(app.start(), /it starts once/);
  await Promise.all([app.stop(), app.stop()]);
  assert.equal(app.status, 'stopped');
  assert.deepEqual(log, ['items started', 'bills started', 'bills stopped', 'items stopped']);
});

test('a module that fails to start stops those started, in reverse, and its error is thrown', async () => {
  const log: string[] = [];
  const broken: Module = {
    name: 'queue',
    start: () => {
      throw new Error('no broker');
    },
    stop: () => {
      log.push('queue stopped');
    },
  };
  const app = makeApp().use(itemsModule(log)).use(billsModule(log)).use(broken);

  await assert.rejects(app.start(), /no broker/);
  assert.equal(app.status, 'stopped');
  assert.deepEqual(log, ['items started', 'bills started', 'bills stopped', 'items stopped']);
});

test("a module's stop that fails or takes too long keeps no other from stopping", async () => {
  const log: string[] = [];
  const slow: Module = { name: 'slow', stop: () => new Promise(() => {}), stopMs: 10 };
  const failing: Module = {
    name: 'failing',
    stop: () => {
      throw new Error('already closed');
    },
  };
  const app = makeApp().use(itemsModule(log)).use(slow).use(failing);

  await app.start();

  const stopped = await app.stop().then(
    () => undefined,
    (error: unknown) => error,
  );

  assert.ok(stopped instanceof AggregateError);
  assert.deepEqual(
    stopped.errors.map((error: Error) => error.message),
    ['already closed', 'The module "slow" didn\'t stop in 10 ms'],
  );
  assert.deepEqual(log, ['items started', 'items stopped']);
});

test("around: each module's in the order of use, one that answers by itself, one that throws", async () => {
  const order: string[] = [];
  const reports: Report[] = [];
  const wrap = (name: string): Module => ({
    name,
    around: async (_request, next) => {
      order.push(`${name} in`);

      const response = await next();

      order.push(`${name} out`);

      return response;
    },
  });
  const app = makeApp()
    .on('report', ({ report }) => {
      reports.push(report);
    })
    .use(wrap('outer'))
    .use(itemsModule())
    .use(wrap('inner'))
    .use({
      name: 'gate',
      around: async (request, next) => {
        if (request.headers.has('x-closed')) {
          return new Response('closed', { status: 503 });
        }

        if (request.headers.has('x-broken')) {
          throw new Error('the gate broke');
        }

        return next();
      },
    });

  assert.equal((await app.fetch(at('/api/items'))).status, 200);
  assert.deepEqual(order, ['outer in', 'inner in', 'inner out', 'outer out']);

  const closed = await app.fetch(at('/api/items', { headers: { 'x-closed': '1' } }));

  assert.equal(closed.status, 503);
  // An answer a module made itself carries the request's id too.
  assert.match(closed.headers.get('x-request-id') ?? '', /^[\da-f-]{36}$/);

  const broken = await app.fetch(at('/api/items', { headers: { 'x-broken': '1' } }));

  assert.equal(broken.status, 500);
  assert.equal((await broken.json()).detail, 'Something went wrong');
  assert.equal(reports.at(-1)?.kind, 'error');
});

test('cors: a preflight answered, an answer marked for an origin that may call, no other', async () => {
  const app = makeApp()
    .use(cors({ origin: ['https://app.example.com'], credentials: true }))
    .use(itemsModule());
  const preflight = await app.fetch(
    at('/api/items', {
      method: 'OPTIONS',
      headers: {
        origin: 'https://app.example.com',
        'access-control-request-method': 'POST',
        'access-control-request-headers': 'content-type',
      },
    }),
  );

  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get('access-control-allow-origin'), 'https://app.example.com');
  assert.equal(preflight.headers.get('access-control-allow-credentials'), 'true');
  assert.equal(preflight.headers.get('access-control-allow-headers'), 'content-type');
  assert.match(preflight.headers.get('access-control-allow-methods') ?? '', /POST/);

  const list = await app.fetch(
    at('/api/items', { headers: { origin: 'https://app.example.com' } }),
  );

  assert.equal(list.headers.get('access-control-allow-origin'), 'https://app.example.com');
  assert.equal(list.headers.get('access-control-expose-headers'), 'x-request-id');
  assert.match(list.headers.get('vary') ?? '', /Origin/);

  const stranger = await app.fetch(
    at('/api/items', { headers: { origin: 'https://evil.example' } }),
  );

  assert.equal(stranger.status, 200);
  assert.equal(stranger.headers.get('access-control-allow-origin'), null);

  const any = await makeApp()
    .use(cors({ origin: '*' }))
    .use(itemsModule())
    .fetch(at('/api/items', { headers: { origin: 'https://other.example' } }));

  assert.equal(any.headers.get('access-control-allow-origin'), '*');
});

test('an answer a module keeps carries each request’s own id, and none is left on it', async () => {
  const kept = new Response(null, { status: 204 });
  const app = defineApp().use({ name: 'kept', around: async () => kept });
  const ask = (id: string) =>
    app.fetch(new Request('https://app.example.com/kept', { headers: { 'x-request-id': id } }));

  for (const id of ['r-1', 'r-2']) {
    const answer = await ask(id);

    assert.equal(answer.status, 204);
    assert.equal(answer.headers.get('x-request-id'), id);
    assert.equal(answer.headers.get('x-content-type-options'), 'nosniff');
  }

  assert.deepEqual([...kept.headers], []);
});

test('health: live while the process runs, ready only while the app runs', async () => {
  const app = makeApp().use(health()).use(itemsModule());
  const ask = async (path: string) => {
    const response = await app.fetch(at(path));

    return [response.status, await response.json()];
  };

  assert.deepEqual(await ask('/health'), [200, { status: 'live' }]);
  assert.deepEqual(await ask('/ready'), [503, { status: 'idle' }]);
  await app.start();
  assert.deepEqual(await ask('/ready'), [200, { status: 'ready' }]);
  await app.stop();
  assert.deepEqual(await ask('/ready'), [503, { status: 'stopped' }]);
});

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

test("refuse: an adapter's error answered with the app's codes and texts", async () => {
  const app = makeApp({ statusCodes: { 413: 'errors.too-large' } }).use(itemsModule());
  const answer = await app.refuse(new Refusal({ status: 413 }), at('/api/items'));

  assert.equal(answer.status, 413);
  assert.equal((await answer.json()).code, 'errors.too-large');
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

test('on: start and stop at their place in the order', async () => {
  const log: string[] = [];
  const app = makeApp()
    .on('start', () => {
      log.push('hook started');
    })
    .on('stop', () => {
      log.push('hook stopped');
    })
    .use(itemsModule(log));

  await app.start();
  assert.throws(() => app.on('error', () => {}), /hooks are added before it starts/);
  await app.stop();
  assert.deepEqual(log, ['hook started', 'items started', 'items stopped', 'hook stopped']);
});

test("refuse: through each module's around, as any request: CORS marks it, a module's context is there", async () => {
  const seen: string[] = [];
  const app = makeApp()
    .use(cors({ origin: 'https://app.example.com' }))
    .use({
      name: 'context',
      around: (request, next) => {
        seen.push(new URL(request.url).pathname);

        return next();
      },
    })
    .use(itemsModule());
  const answer = await app.refuse(
    new Refusal({ status: 413 }),
    at('/api/items', { method: 'POST', headers: { origin: 'https://app.example.com' } }),
  );

  assert.equal(answer.status, 413);
  assert.equal(answer.headers.get('access-control-allow-origin'), 'https://app.example.com');
  assert.match(answer.headers.get('x-request-id') ?? '', /^[\da-f-]{36}$/);
  assert.deepEqual(seen, ['/api/items']);
});

test("a path outside the prefix: the app's 404 problem, or what a request hook answers", async () => {
  const plain = makeApp().use(itemsModule());

  // By default, the app's 404 problem, as for an address under the prefix that no module has.
  assert.equal(
    (await plain.fetch(at('/items'))).headers.get('content-type'),
    'application/problem+json',
  );

  // A page's plain 404 is a hook's: it knows the app's prefix, as the app does.
  const app = makeApp()
    .on('request', ({ request }) =>
      new URL(request.url).pathname.startsWith('/api/')
        ? undefined
        : new Response('Not Found', { status: 404, headers: { 'content-type': 'text/plain' } }),
    )
    .use(itemsModule());
  const page = await app.fetch(at('/nowhere'));

  assert.equal(page.status, 404);
  assert.equal(await page.text(), 'Not Found');
  assert.equal(
    (await app.fetch(at('/api/nowhere'))).headers.get('content-type'),
    'application/problem+json',
  );
});

test('drain: every module at once as the server stops taking requests; stop comes after, once', async () => {
  const log: string[] = [];
  let release = () => {};
  const worker: Module = {
    name: 'worker',
    drain: () =>
      new Promise<void>((resolve) => {
        log.push('worker draining');
        release = resolve;
      }),
    stop: () => {
      log.push('worker stopped');
    },
  };
  const app = makeApp()
    .use(itemsModule(log))
    .use(worker)
    .on('drain', () => {
      log.push('hook drained');
    });

  await app.start();

  const drained = app.drain();

  // Draining, the app still answers, though it is no longer ready.
  assert.equal(app.status, 'stopping');
  assert.equal((await app.fetch(at('/api/items'))).status, 200);

  const stopped = app.stop();

  await new Promise((resolve) => setTimeout(resolve, 10));
  assert.deepEqual(log, ['items started', 'worker draining', 'hook drained']);
  release();
  await drained;
  await stopped;
  assert.deepEqual(log, [
    'items started',
    'worker draining',
    'hook drained',
    'worker stopped',
    'items stopped',
  ]);
  assert.equal(app.status, 'stopped');
});

test('drain: one that fails or takes too long keeps no other from draining, nor the app from stopping', async () => {
  const log: string[] = [];
  const app = makeApp()
    .use({ name: 'slow', drain: () => new Promise(() => {}), stopMs: 10 })
    .use({
      name: 'failing',
      drain: () => {
        throw new Error('no queue');
      },
    })
    .use(itemsModule(log));

  await app.start();

  // Not asked to drain, `stop` drains and throws what failed with its own.
  const stopped = await app.stop().then(
    () => undefined,
    (error: unknown) => error,
  );

  assert.ok(stopped instanceof AggregateError);
  assert.deepEqual(
    stopped.errors.map((error: Error) => error.message),
    ['The module "slow" didn\'t drain in 10 ms', 'no queue'],
  );
  assert.deepEqual(log, ['items started', 'items stopped']);
});

test('a problem’s title is its status’s name in RFC 9110, where Node’s list has an older one too', async () => {
  const titles: unknown[] = [];

  for (const status of [404, 413, 422, 599, 499]) {
    const app = defineApp().on('request', () => {
      throw new Refusal({ status });
    });
    const answer = await app.fetch(new Request('https://app.example.com/'));

    titles.push(((await answer.json()) as { title: string }).title);
  }

  assert.deepEqual(titles, [
    'Not Found',
    'Content Too Large',
    'Unprocessable Content',
    'Server Error',
    'Client Error',
  ]);
});
