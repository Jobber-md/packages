import * as z from 'zod';

import { bytes, defineContract, defineMeta, formData, stream } from '@jobber-space/api';
import type { Contract } from '@jobber-space/api';
import { defineApp, defineModule } from '@jobber-space/api/app';
import type { AppOptions } from '@jobber-space/api/app';
import { defineServer, duty, Refusal } from '@jobber-space/api/server';
import type {
  Duty,
  MacroAt,
  Macros,
  Report,
  Routes,
  Server,
  ServerOptions,
} from '@jobber-space/api/server';

/* One API for every test: invented resources, invented data. */

export const flowId = '6f9c1d2e-8b7a-4c3d-9e1f-2a3b4c5d6e7f';

/** What the app says of its operations: open to anyone, or not. */
export const meta = z.object({ public: z.boolean().default(false) });

export const Flow = z.object({ id: z.string(), name: z.string() });

export const flows = defineContract([
  {
    method: 'GET',
    path: '/flows',
    query: z.object({
      page: z.coerce.number().int().min(1).optional(),
      tag: z.union([z.string(), z.array(z.string())]).optional(),
    }),
    response: { 200: z.array(Flow), 403: 'flows.list.forbidden' },
  },
  {
    method: 'GET',
    path: '/flows/drafts',
    response: { 200: z.array(Flow) },
  },
  {
    method: 'POST',
    path: '/flows/:flow/publish',
    params: z.object({ flow: z.uuid() }),
    body: z.object({ note: z.string().max(10, 'errors.note-too-long').optional() }),
    response: {
      200: Flow,
      202: null,
      403: 'flows.publish.forbidden',
      404: 'flows.not-found',
      409: ['flows.publish.empty', 'flows.closed'],
    },
  },
  {
    method: 'DELETE',
    path: '/flows/:flow',
    response: { 204: null, 404: 'flows.not-found' },
  },
  {
    method: 'GET',
    path: '/flows/:flow/progress',
    response: { 200: stream({ progress: z.object({ done: z.number() }), note: z.string() }) },
  },
  {
    method: 'GET',
    path: '/flows/:flow/recording',
    response: { 200: bytes() },
  },
  {
    method: 'POST',
    path: '/flows/import',
    body: formData(),
    response: { 201: Flow },
  },
]);

/** The app's contracts, written and joined for its meta. */
export const definers = defineMeta(meta);

export const health = definers.defineContract([
  { method: 'GET', path: '/health', meta: { public: true }, response: { 200: z.unknown() } },
]);

export const api = definers.defineContracts([flows, health], {
  common: { 400: 'errors.validation', 401: 'errors.session-required' },
});

/* The texts, in two languages; a key without one is its own text. */
const texts: Readonly<Record<'en' | 'ro', Readonly<Record<string, string>>>> = {
  en: {
    'errors.validation': 'Check the fields',
    'errors.session-required': 'Sign in to go on',
    'errors.note-too-long': 'A note is at most 10 letters',
    'flows.publish.forbidden': "You can't publish flows",
    'flows.not-found': 'No such flow',
    'flows.publish.empty': 'An empty flow has nothing to publish',
    'flows.closed': 'The flow is closed: {since}',
    'errors.too-large': 'The body is too large',
    'http-404': 'Nothing here',
    'http-500': 'Something went wrong',
  },
  ro: {
    'flows.publish.forbidden': 'Nu puteți publica fluxuri',
  },
};

export function translate(
  key: string,
  incoming: Request,
  values: Readonly<Record<string, unknown>> = {},
): string {
  const language = incoming.headers.get('accept-language') === 'ro' ? 'ro' : 'en';
  const text = texts[language][key] ?? texts.en[key] ?? key;

  return text.replaceAll(/\{(\w+)\}/g, (_, name: string) => String(values[name]));
}

/** What every handler of the test server gets, unless its route is open to anyone: who signed in, and the access it must check. */
interface Ctx {
  readonly user: string | undefined;
  readonly owed: Duty | undefined;
}

/**
 * The server's options a test changes, `undefined` taking one away; `auth`, what its macro of the
 * same name derives.
 */
type Overrides = {
  readonly [K in keyof ServerOptions]?: ServerOptions[K] | undefined;
} & { readonly auth?: (request: Request, at: MacroAt) => Ctx };

/**
 * An app of one module, the API's routes: the server a test sends its requests to. A report it
 * makes is the app's.
 */
// The server's own types are any API's: a test serves whichever it was written for.
export function serve<Ms extends Macros>(
  server: Server<never, Ms>,
  routes: readonly Pick<Routes<Contract, NoInfer<Ms>>, '~macros'>[],
  options: AppOptions = {},
) {
  const reports: Report[] = [];
  const app = defineApp(options)
    .use(defineModule({ name: 'api', server: server as never, routes: routes as never }))
    .on('report', ({ report }) => {
      reports.push(report);
    });

  return { server: app, reports };
}

/** The app's options a test changes; `undefined` takes one away. */
type AppOverrides = {
  readonly [K in keyof AppOptions]?: AppOptions[K] | undefined;
};

/**
 * A server of the API, with the reports it made. `user` signs in as `Bearer <name>`, on every
 * route but one open to anyone (`auth: false`). Every status no operation names is
 * `http-<status>`, unless the app's options say otherwise.
 */
export function makeServer(overrides: Overrides = {}, appOptions: AppOverrides = {}) {
  const store = new Map([[flowId, { id: flowId, name: 'Welcome', secret: 'hash', closed: false }]]);
  const { auth, ...options } = overrides;
  const app = defineServer(api, {
    refusalOf: (error) =>
      error instanceof Closed
        ? { status: 409, code: 'flows.closed', values: { since: 'May' } }
        : null,
    keepAliveMs: 10,
    ...(options as ServerOptions),
  }).macro('auth', {
    default: true,
    derive: (_on: boolean, { request }, at): Ctx => {
      if (auth) {
        return auth(request, at);
      }

      const user = request.headers.get('authorization')?.replace('Bearer ', '');

      if (!user) {
        throw new Refusal({ status: 401 });
      }

      return { user, owed: duty(request, 'access') };
    },
  });

  const flowRoutes = app
    .routes(flows)
    .get('/flows', (input) => {
      if (!may(input, 'ana')) {
        return input.fail(403, 'flows.list.forbidden');
      }

      return input.response(200, [...store.values()]);
    })
    .get('/flows/drafts', ({ response, owed }) => {
      owed?.done();

      return response(200, []);
    })
    .post('/flows/:flow/publish', (input) => {
      const { params, body, fail, response } = input;

      if (!may(input, 'ana')) {
        return fail(403, 'flows.publish.forbidden');
      }

      const flow = store.get(params.flow);

      if (!flow) {
        return fail(404, 'flows.not-found');
      }

      if (flow.closed) {
        throw new Closed();
      }

      if (body.note === 'later') {
        return response(202);
      }

      if (body.note === 'undeclared') {
        throw new Refusal({ status: 410, code: 'flows.gone' });
      }

      if (body.note === 'empty') {
        return fail(409, 'flows.publish.empty');
      }

      return response(200, flow);
    })
    .delete('/flows/:flow', ({ response }) => response(204))
    .get('/flows/:flow/progress', ({ response, owed }) => {
      owed?.done();

      // Two events aren't what the contract says: the server drops one and reports it.
      return response(200, progressEvents() as never);
    })
    .get('/flows/:flow/recording', ({ response, responseHeaders, owed }) => {
      owed?.done();
      responseHeaders.set('content-type', 'audio/wav');

      return response(200, 'RIFF');
    })
    .post('/flows/import', async ({ body, response, owed }) => {
      owed?.done();

      const name = body.get('name');

      return response(201, { id: 'f2', name: typeof name === 'string' ? name : '' });
    });

  const healthRoutes = app
    .routes(health)
    .get('/health', { auth: false }, ({ response }) => response(200, 'ok'));
  const { server, reports } = serve(app, [flowRoutes, healthRoutes], {
    prefix: '/api',
    translate,
    ...(appOptions as AppOptions),
  });

  return { app, server, reports, store, flowRoutes, healthRoutes };
}

class Closed extends Error {}

/** Whether the signed-in user may: theirs, or an admin's. Counts as the handler's check. */
function may(input: Ctx, user: string): boolean {
  input.owed?.done();

  return input.user === user || input.user === 'admin';
}

async function* progressEvents() {
  yield { event: 'progress', data: { done: 1 } };
  yield { event: 'progress', data: { done: 'no' } };
  yield { event: 'note', data: 'half way' };
  yield { event: 'progress', data: { done: 2, extra: true } };
}

/** A request to the test server. */
export function toRequest(
  method: string,
  path: string,
  {
    user,
    body,
    language,
    headers = {},
  }: {
    readonly user?: string;
    readonly body?: unknown;
    readonly language?: string;
    readonly headers?: Readonly<Record<string, string>>;
  } = {},
): Request {
  return new Request(`http://api.example.com/api${path}`, {
    method,
    headers: {
      ...(user && { authorization: `Bearer ${user}` }),
      ...(language && { 'accept-language': language }),
      ...(body !== undefined &&
        !(body instanceof FormData) && { 'content-type': 'application/json' }),
      ...headers,
    },
    ...(body !== undefined && { body: body instanceof FormData ? body : JSON.stringify(body) }),
  });
}

/** A fetch that records each request and answers from a list, in order. */
export function fakeFetch(...answers: (Response | Error | (() => Response | Promise<Response>))[]) {
  const requests: (RequestInit & { readonly url: string; readonly headers: Headers })[] = [];

  const fetch = async (
    input: string | URL | Request,
    init: RequestInit = {},
  ): Promise<Response> => {
    const url = input instanceof Request ? input.url : input.toString();

    requests.push({ ...init, url, headers: new Headers(init.headers) });
    const answer = answers.shift();

    if (answer === undefined) {
      throw new Error(`${url}: no answer left`);
    }

    if (answer instanceof Error) {
      throw answer;
    }

    return typeof answer === 'function' ? answer() : answer;
  };

  return { fetch, requests };
}

const titles: Readonly<Record<number, string>> = {
  400: 'Bad Request',
  401: 'Unauthorized',
  403: 'Forbidden',
  404: 'Not Found',
  409: 'Conflict',
  410: 'Gone',
  413: 'Content Too Large',
  429: 'Too Many Requests',
  500: 'Internal Server Error',
};

/** The problem the server answers (RFC 9457): `about:blank`, titled by its status, and its code. */
export const problem = (
  status: number,
  code: string,
  detail: string,
  extra: Readonly<Record<string, unknown>> = {},
) => ({
  type: 'about:blank',
  title: titles[status],
  status,
  detail,
  code,
  ...extra,
});

export function problemResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/problem+json' },
  });
}

export function jsonResponse(
  status: number,
  body: unknown,
  headers: Readonly<Record<string, string>> = {},
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', ...headers },
  });
}
