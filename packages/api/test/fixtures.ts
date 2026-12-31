import * as z from 'zod';

import { bytes, defineContract, defineContracts, formData, stream } from '@jobber-space/api';
import { Api, defineApp, duty, middleware, Refusal } from '@jobber-space/api/server';
import type {
  AppOptions,
  Module,
  ApiOptions,
  Duty,
  MiddlewareInput,
  Report,
} from '@jobber-space/api/server';

/* One API for every test: invented resources, invented data. */

export const flowId = '6f9c1d2e-8b7a-4c3d-9e1f-2a3b4c5d6e7f';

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

export const health = defineContract([
  { method: 'GET', path: '/health', response: { 200: z.unknown() } },
]);

export const api = defineContracts([flows, health], {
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

/** What every handler of the flows gets: who signed in, and the access it must check. */
interface Ctx {
  readonly user: string | undefined;
  readonly owed: Duty | undefined;
}

/**
 * The flows module's options a test changes, `undefined` taking one away; `auth`, what its
 * middleware of the same name adds.
 */
type Overrides = {
  readonly [K in keyof ApiOptions]?: ApiOptions[K] | undefined;
} & { readonly auth?: (input: MiddlewareInput) => Ctx };

/** An app of the modules a test serves, and the reports it made. */
export function serve(modules: readonly Module[], options: AppOptions = {}) {
  const reports: Report[] = [];
  const app = defineApp(options).on('report', ({ report }) => {
    reports.push(report);
  });

  for (const module of modules) {
    app.use(module);
  }

  return { server: app, reports };
}

/** The app's options a test changes; `undefined` takes one away. */
type AppOverrides = {
  readonly [K in keyof AppOptions]?: AppOptions[K] | undefined;
};

/**
 * An app of the API, with the reports it made: the flows, which `user` signs in to as
 * `Bearer <name>`, and the health, open to anyone. Every status no operation names is
 * `http-<status>`, unless the app's options say otherwise.
 */
export function makeServer(overrides: Overrides = {}, appOptions: AppOverrides = {}) {
  const store = new Map([[flowId, { id: flowId, name: 'Welcome', secret: 'hash', closed: false }]]);
  const { auth, ...options } = overrides;
  const signIn = middleware((input): Ctx => {
    if (auth) {
      return auth(input);
    }

    const user = input.request.headers.get('authorization')?.replace('Bearer ', '');

    if (!user) {
      throw new Refusal({ status: 401 });
    }

    return { user, owed: duty(input.request, 'access') };
  });

  const flowsModule = new Api({
    name: 'flows',
    contract: flows,
    refusalOf: (error) =>
      error instanceof Closed
        ? { status: 409, code: 'flows.closed', values: { since: 'May' } }
        : null,
    keepAliveMs: 10,
    ...(options as ApiOptions),
  })
    .use(signIn)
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

  const healthModule = new Api({
    name: 'health',
    contract: health,
    ...(options as ApiOptions),
  }).get('/health', ({ response }) => response(200, 'ok'));
  const { server, reports } = serve([flowsModule, healthModule], {
    prefix: '/api',
    translate,
    common: api.common,
    ...(appOptions as AppOptions),
  });

  return { server, reports, store, flowsModule, healthModule };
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

/** An answer as a test compares it: its status, and its body as JSON or text. */
export const read = async (response: Response) => ({
  status: response.status,
  body: response.headers.get('content-type')?.includes('json')
    ? await response.json()
    : await response.text(),
});
