import { Api, cors, defineApp, health } from '@jobber-space/api/app';
import type { App, AppStatus, Module, RouteInput } from '@jobber-space/api/app';
import { cacheControl, middleware, Refusal, timeout } from '@jobber-space/api/server';
import type { Entry, MiddlewareInput, Report } from '@jobber-space/api/server';

import { api, expect, flows, health as healthContract } from './contract.ts';
import type { Same } from './contract.ts';

// What an app makes of its modules, for TypeScript: type checks alone, nothing runs.

const signedIn = middleware(() => ({ user: 'ana' }));
const roleOf = middleware(({ user }: MiddlewareInput & { readonly user: string }) => ({
  role: user === 'ana' ? ('admin' as const) : ('guest' as const),
}));

// A module answers its contract: its handlers get what its middleware before them added, in turn.
export const core = new Api({
  name: 'core',
  contract: healthContract,
  start: async () => {},
  stopMs: 5000,
})
  .use(signedIn)
  .use(roleOf)
  .get('/health', ({ response, user, role }) => {
    expect<string>(user);
    expect<Same<typeof role, 'admin' | 'guest'>>(true);

    return response(200, 'ok');
  });

expect<Module>(core);

// @ts-expect-error a middleware that needs a user, before anything added one
new Api({ name: 'core', contract: healthContract }).use(roleOf);

new Api({ name: 'core', contract: healthContract })
  // @ts-expect-error no such path in the contract
  .get('/healthz', ({ response }) => response(200, 'ok'))
  // @ts-expect-error a method the path doesn't have
  .post('/health', ({ response }) => response(200, 'ok'));

new Api({ name: 'core', contract: healthContract }).get(
  '/health',
  // @ts-expect-error a route ends with its handler, after its own middleware
  ({ response }) => response(200, 'ok'),
  timeout(1000),
);

// A route's own middleware, up to three, each reading what those before it added.
new Api({ name: 'flows', contract: flows }).use(signedIn).get(
  '/flows',
  roleOf,
  middleware(
    ({ role, query }: RouteInput<(typeof flows)[0], { readonly role: 'admin' | 'guest' }>) => {
      expect<number | undefined>(query.page);

      if (role !== 'admin') {
        throw new Refusal({ status: 403 });
      }

      return { admin: true as const };
    },
  ),
  cacheControl('private, max-age=60'),
  ({ admin, user, response }) => {
    expect<true>(admin);
    expect<string>(user);

    return response(200, []);
  },
);

// Any object with a name is a module: what it starts, stops and wraps a request in, all optional.
const tracing = {
  name: 'tracing',
  around: async (request, next, app) => {
    expect<Request>(request);
    expect<AppStatus>(app.status);

    return next();
  },
} satisfies Module;

// What every module answers with is said once, to the app.
export const app: App = defineApp({
  prefix: '/api',
  common: api.common,
  statusCodes: { 404: 'errors.not-found' },
})
  .use(cors({ origin: (origin) => origin.endsWith('.example.com'), credentials: true }))
  .use(health({ live: '/livez', ready: '/readyz' }))
  .use(tracing)
  .use(core);

export const guarded: App = defineApp({ prefix: '/api' })
  .use(core)
  .on('request', ({ entry, fail }) => {
    expect<Same<typeof entry, Entry | undefined>>(true);

    // A hook knows the operation by its address; what a route runs is its module's middleware.
    if (entry?.address.startsWith('DELETE ')) {
      return fail(403, 'errors.read-only');
    }
  });

guarded.on('request', ({ entry }) => {
  // @ts-expect-error an operation says no more than HTTP: a route's policies are its middleware
  expect(entry?.meta);
});

// @ts-expect-error middleware is a module's, written before its routes
defineApp({ middleware: [] });

export async function serving(request: Request) {
  expect<Response>(await app.fetch(request, { ip: '203.0.113.7' }));
  expect<Same<typeof app.status, AppStatus>>(true);

  // @ts-expect-error a module has a name
  app.use({ start: async () => {} });

  app
    .on('request', (event) => {
      const { id, ip } = event;

      expect<Request>(event.request);
      expect<string>(id);
      expect<string | undefined>(ip);
      // The operation, before anything runs: none for an address no module has.
      expect<Same<typeof event.entry, Entry | undefined>>(true);
      expect<string | undefined>(event.entry?.address);
    })
    .on('response', ({ response, ms }) => (ms > 1000 ? response : undefined))
    .on('error', ({ error }) => expect<unknown>(error))
    .on('report', ({ report, id }) => {
      expect<Report>(report);
      expect<string>(id);
    })
    .on('start', async () => {})
    .on('drain', async () => {});

  // As the server stops taking requests: what winds down beside those under way.
  expect<Promise<void>>(app.drain());

  // A path outside the prefix is the app's 404, or what a request hook answers.
  defineApp({ prefix: '/api' }).on('request', ({ request }) =>
    new URL(request.url).pathname.startsWith('/api/')
      ? undefined
      : new Response('Not Found', { status: 404 }),
  );

  // @ts-expect-error an app's answers outside the prefix are its hooks' and modules'
  defineApp({ prefix: '/api', outside: () => new Response('Not Found', { status: 404 }) });

  // A module drains, and has its time for it as for its stop.
  defineApp().use({ name: 'jobs', drain: async () => {}, stopMs: 25_000 });

  // The adapter says what it knows of the connection, and refuses what it refused itself.
  expect<Response>(await app.fetch(new Request('http://x/'), { ip: '203.0.113.7', host: 'x' }));
  expect<Response>(await app.refuse(new Refusal({ status: 413 }), new Request('http://x/')));

  // @ts-expect-error a connection is what the adapter knows of it, nothing else
  await app.fetch(new Request('http://x/'), { port: 443 });

  // @ts-expect-error a report hook only sees: the answer is made
  app.on('report', () => new Response());

  // @ts-expect-error an error hook only sees: what it answers is the app's 500
  app.on('error', () => new Response());

  // @ts-expect-error no such hook
  app.on('beforeHandle', () => {});

  // A refusal is thrown, so it is returned as an answer is; its code is the app's own.
  app
    .on('request', ({ request, fail }) =>
      request.headers.has('x-closed') ? fail(503, 'errors.maintenance') : undefined,
    )
    .on('response', async ({ response, fail }) => {
      if (response.status === 201) {
        return fail(409, 'errors.too-late', { values: { at: '10:00' } });
      }
    });

  const cache = new Map<string, number>();

  // @ts-expect-error a value a hook returns by chance is no answer, and the types say so
  app.on('request', ({ id }) => cache.set(id, 1));
}
