import * as z from 'zod';

import { bytes, defineContract, defineContracts, formData, json, stream } from '../dist/index.js';
import { defineContext, Refusal } from '../dist/server.js';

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
    response: { 200: stream({ progress: z.object({ done: z.number() }), note: json() }) },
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
  { method: 'GET', path: '/health', session: false, response: { 200: json() } },
]);

export const api = defineContracts([flows, health], {
  common: { 400: 'errors.validation', 401: 'errors.session-required' },
});

/* The texts, in two languages; a key without one is its own text. */
const texts = {
  en: {
    'errors.validation': 'Check the fields',
    'errors.session-required': 'Sign in to go on',
    'errors.note-too-long': 'A note is at most 10 letters',
    'flows.publish.forbidden': "You can't publish flows",
    'flows.not-found': 'No such flow',
    'flows.publish.empty': 'An empty flow has nothing to publish',
    'flows.closed': 'The flow is closed: {since}',
    'http-404': 'Nothing here',
    'http-500': 'Something went wrong',
  },
  ro: {
    'flows.publish.forbidden': 'Nu puteți publica fluxuri',
  },
};

export function translate(key, incoming, values = {}) {
  const language = incoming.headers.get('accept-language') === 'ro' ? 'ro' : 'en';
  const text = texts[language][key] ?? texts.en[key] ?? key;

  return text.replaceAll(/\{(\w+)\}/g, (_, name) => String(values[name]));
}

/** A server of the API, with the reports it made. `user` signs in as `Bearer <name>`. */
export function makeServer(overrides = {}) {
  const reports = [];
  const store = new Map([[flowId, { id: flowId, name: 'Welcome', secret: 'hash', closed: false }]]);
  const app = defineContext({
    context: (incoming) => {
      const user = incoming.headers.get('authorization')?.replace('Bearer ', '');

      return { user, checked: { done: false } };
    },
    guard: ({ user }, entry) => {
      if (entry.session && !user) {
        throw new Refusal({ status: 401 });
      }
    },
    after: ({ checked }, entry) => {
      if (entry.session && !checked.done) {
        throw new Error(`${entry.address}: the handler checked no access`);
      }
    },
    refusalOf: (error) =>
      error instanceof Closed
        ? { status: 409, code: 'flows.closed', values: { since: 'May' } }
        : null,
    translate,
    statusCode: (status) => `http-${status}`,
    report: (report) => reports.push(report),
    prefix: '/api',
    keepAliveMs: 10,
    ...overrides,
  });

  const flowRoutes = app
    .routes(flows)
    .get('/flows', (input) => {
      if (!may(input, 'ana')) {
        return input.fail(403, 'flows.list.forbidden');
      }

      return input.response(200, [...store.values()]);
    })
    .get('/flows/drafts', ({ response, checked }) => {
      checked.done = true;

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
    .get('/flows/:flow/progress', ({ response, checked }) => {
      checked.done = true;

      return response(200, progressEvents());
    })
    .get('/flows/:flow/recording', ({ response, responseHeaders, checked }) => {
      checked.done = true;
      responseHeaders.set('content-type', 'audio/wav');

      return response(200, 'RIFF');
    })
    .post('/flows/import', async ({ body, response, checked }) => {
      checked.done = true;

      return response(201, { id: 'f2', name: body.get('name') });
    });

  const healthRoutes = app.routes(health).get('/health', ({ response }) => response(200, 'ok'));
  const server = app.api(api, [flowRoutes, healthRoutes]);

  return { app, server, reports, store, flowRoutes, healthRoutes };
}

class Closed extends Error {}

/** Whether the signed-in user may: theirs, or an admin's. Counts as the handler's check. */
function may(input, user) {
  input.checked.done = true;

  return input.user === user || input.user === 'admin';
}

async function* progressEvents() {
  yield { event: 'progress', data: { done: 1 } };
  yield { event: 'progress', data: { done: 'no' } };
  yield { event: 'note', data: 'half way' };
  yield { event: 'progress', data: { done: 2, extra: true } };
}

/** A request to the test server. */
export function toRequest(method, path, { user, body, language, headers = {} } = {}) {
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
export function fakeFetch(...answers) {
  const requests = [];

  const fetch = async (url, init = {}) => {
    requests.push({ url: String(url), ...init, headers: new Headers(init.headers) });
    const answer = answers.shift();

    if (answer instanceof Error) {
      throw answer;
    }

    return typeof answer === 'function' ? answer() : answer;
  };

  return { fetch, requests };
}

export function jsonResponse(status, body, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', ...headers },
  });
}
