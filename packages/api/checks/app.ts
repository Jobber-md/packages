import { cors, defineApp, defineModule, health } from '@jobber-space/api/app';
import type { App, AppStatus, Module } from '@jobber-space/api/app';
import { defineContext, Refusal } from '@jobber-space/api/server';
import type { Entry, Report } from '@jobber-space/api/server';

import { api, expect, health as healthContract } from './contract.ts';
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
    .on('start', async () => {});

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
