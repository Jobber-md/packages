import type * as z from 'zod';

import { cors, defineApp, defineModule, health } from '@jobber-space/api/app';
import type { App, AppStatus, Module } from '@jobber-space/api/app';
import { defineContext, Refusal } from '@jobber-space/api/server';
import type { Entry, Report } from '@jobber-space/api/server';

import { api, expect, health as healthContract } from './contract.ts';
import type { meta } from './contract.ts';
import type { Same } from './contract.ts';

// What an app makes of its modules, for TypeScript: type checks alone, nothing runs.

const signedIn = defineContext(api, { context: () => ({ user: 'ana' }) });
const anonymous = defineContext(api, { context: () => ({ guest: true }) });

// A module's routes are its context's: their handlers get what its `context` returns.
export const core = defineModule({
  name: 'core',
  context: signedIn,
  routes: [
    signedIn.routes(healthContract).get('/health', ({ response, user }) => {
      expect<string>(user);

      return response(200, 'ok');
    }),
  ],
  start: async () => {},
  stopMs: 5000,
});

defineModule({
  name: 'mixed',
  context: signedIn,
  // @ts-expect-error routes written with another context, whose handlers get another context
  routes: [anonymous.routes(healthContract).get('/health', ({ response }) => response(200, 'ok'))],
});

// Any object with a name is a module: what it starts, stops and wraps a request in, all optional.
const tracing = {
  name: 'tracing',
  around: async (request, next, app) => {
    expect<Request>(request);
    expect<AppStatus>(app.status);

    return next();
  },
} satisfies Module;

export const app: App = defineApp({ prefix: '/api', statusCodes: { 404: 'errors.not-found' } })
  .use(cors({ origin: (origin) => origin.endsWith('.example.com'), credentials: true }))
  .use(health({ live: '/livez', ready: '/readyz' }))
  .use(tracing)
  .use(core);

// An app says the `meta` its hooks read: what the app's schema makes of an operation's.
type AppMeta = z.output<typeof meta>;

expect<Same<typeof core, Module<AppMeta>>>(true);

export const typed: App<AppMeta> = defineApp<AppMeta>({ prefix: '/api' })
  // A module of no API fits any app.
  .use(cors({ origin: 'https://app.example.com' }))
  .use(core)
  .on('request', ({ entry, fail }) => {
    expect<Same<typeof entry, Entry<AppMeta> | undefined>>(true);

    if (entry && !entry.meta.public && entry.meta.roles.length === 0) {
      return fail(403, 'errors.no-role');
    }
  })
  .on('report', ({ entry }) => expect<string[] | undefined>(entry?.meta.roles));

typed.on('request', ({ entry }) => {
  // @ts-expect-error a key the app's meta doesn't have
  expect(entry?.meta.rols);
});

// @ts-expect-error a module whose operations' meta lacks what the app's hooks read
defineApp<{ readonly tenant: string }>().use(core);

// The app's macros are typed by its meta too.
defineApp<AppMeta>({ macros: { public: async (open, { next }) => (expect<true>(open), next()) } });

// @ts-expect-error a key the app's meta doesn't have
defineApp<AppMeta>({ macros: { open: async (_value, { next }) => next() } });

// Without it, a hook reads any meta, unchecked.
defineApp()
  .use(core)
  .on('request', ({ entry }) => expect<unknown>(entry?.meta['tenant']));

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
      expect<unknown>(event.entry?.meta['public']);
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
