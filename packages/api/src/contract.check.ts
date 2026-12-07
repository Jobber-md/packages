import * as z from 'zod';

import { createHref, defineClient } from './client.js';
import { bytes, defineContract, defineContracts, formData, json, stream } from './contract.js';
import type { ErrorBody } from './contract.js';
import { defineContext } from './server.js';
import { defineStreamCalls, defineStreamClient } from './stream.js';

// What a contract makes of its operations, for TypeScript. A type check alone: nothing runs.
type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : never) : never;

declare function expect<T>(value: T): void;

const Flow = z.object({ id: z.string(), name: z.string(), createdAt: z.iso.datetime() });

const flows = defineContract([
  {
    method: 'GET',
    path: '/flows',
    query: z.object({ page: z.coerce.number<number>().optional() }),
    response: { 200: z.array(Flow), 403: 'flows.list.forbidden' },
  },
  {
    method: 'GET',
    path: '/flows/search',
    query: z.object({ text: z.string() }),
    response: { 200: z.array(Flow) },
  },
  {
    method: 'POST',
    path: '/flows/:flow/publish',
    body: z.object({ note: z.string().optional() }),
    response: {
      200: Flow,
      202: null,
      403: 'flows.publish.forbidden',
      409: ['flows.publish.empty', 'flows.closed'],
    },
  },
  {
    method: 'DELETE',
    path: '/flows/:flow',
    params: z.object({ flow: z.uuid() }),
    response: { 204: null, 404: 'flows.not-found' },
  },
  {
    method: 'GET',
    path: '/flows/:flow/progress',
    response: { 200: stream({ progress: json<{ done: number }>(), done: Flow }) },
  },
  { method: 'GET', path: '/flows/:flow/recording', response: { 200: bytes() } },
  { method: 'POST', path: '/flows/import', body: formData(), response: { 201: Flow } },
]);

const health = defineContract([
  { method: 'GET', path: '/health', session: false, response: { 200: json<'ok'>() } },
]);

const api = defineContracts([flows, health], {
  common: { 400: 'errors.validation', 401: 'errors.session-required' },
});

/* The server */

async function* progressEvents() {
  yield { event: 'progress' as const, data: { done: 1 } };
}

const app = defineContext<{ readonly can: (what: string) => boolean }>({
  context: () => ({ can: () => true }),
  translate: (key) => key,
});

export const flowRoutes = app
  .routes(flows)
  .get('/flows', ({ query, can, fail, response }) => {
    expect<Same<typeof query, { page?: number | undefined }>>(true);

    if (!can('flows.read')) {
      return fail(403, 'flows.list.forbidden');
    }

    return response(200, [{ id: 'f1', name: 'A', createdAt: '2026-01-01T00:00:00Z' }]);
  })
  .get('/flows/search', ({ query, response }) => {
    expect<string>(query.text);

    return response(200, []);
  })
  .post('/flows/:flow/publish', ({ params, body, fail, response }) => {
    expect<Same<typeof params, { readonly flow: string }>>(true);
    expect<string | undefined>(body.note);

    if (body.note === '') {
      return fail(409, 'flows.closed', { values: { since: 'May' } });
    }

    return body.note ? response(202) : fail(403, 'flows.publish.forbidden');
  })
  .delete('/flows/:flow', ({ response }) => response(204))
  .get('/flows/:flow/progress', ({ response }) => response(200, progressEvents()))
  .get('/flows/:flow/recording', ({ response }) => response(200, new Blob(['RIFF'])))
  .post('/flows/import', ({ body, response }) => {
    expect<FormData>(body);

    return response(201, { id: 'f2', name: body.get('name') as string, createdAt: '' });
  });

app
  .routes(flows)
  // @ts-expect-error no such path in the contract
  .get('/flow', ({ response }) => response(200, []))
  // @ts-expect-error a status the operation doesn't answer
  .get('/flows', ({ response }) => response(201, []))
  // @ts-expect-error a body that isn't its schema's
  .post('/flows/:flow/publish', ({ response }) => response(200, { id: 1 }))
  // @ts-expect-error 204 has no body
  .delete('/flows/:flow', ({ response }) => response(204, {}))
  // @ts-expect-error a method the path doesn't have
  .put('/flows', ({ response }) => response(200, []))
  .post('/flows/:flow/publish', ({ fail }) =>
    // @ts-expect-error a code the operation doesn't declare for 409
    fail(409, 'flows.publish.forbidden'),
  )
  .get('/flows', ({ fail }) =>
    // @ts-expect-error a status the operation doesn't declare an error for
    fail(404, 'flows.not-found'),
  )
  .get('/flows/search', ({ params }) => {
    // @ts-expect-error GET /flows/search has no params
    expect(params.flow);

    return null as never;
  });

/* The client */

const http = defineClient(api, { baseUrl: '/api' });

export async function calls() {
  const list = await http.get('/flows', { query: { page: 2 } });

  if (list.ok) {
    expect<Same<typeof list.status, 200>>(true);
    expect<string>(list.data[0]!.name);
  } else if (list.kind === 'refused') {
    expect<Same<typeof list.status, 400 | 401 | 403>>(true);
    expect<'flows.list.forbidden' | 'errors.validation' | 'errors.session-required'>(
      list.error.code,
    );
  }

  const published = await http.post('/flows/:flow/publish', { params: { flow: 'f1' }, body: {} });

  if (published.ok) {
    expect<
      Same<
        typeof published,
        | { readonly ok: true; readonly status: 200; readonly data: z.output<typeof Flow> }
        | { readonly ok: true; readonly status: 202; readonly data: undefined }
      >
    >(true);
  } else if (published.kind === 'refused' && published.status === 409) {
    expect<Same<typeof published.error, ErrorBody<'flows.publish.empty' | 'flows.closed'>>>(true);
  }

  const recording = await http.get('/flows/:flow/recording', { params: { flow: 'f1' } });

  if (recording.ok) {
    expect<Blob>(recording.data);
  }

  await http.get('/health');
  await http.get('/flows');
  await http.delete('/flows/:flow', { params: { flow: '7d1c…' } });

  // @ts-expect-error no such path
  await http.get('/flow');
  // @ts-expect-error a path needs its params
  await http.get('/flows/:flow/recording');
  // @ts-expect-error a param the path doesn't have
  await http.get('/flows/:flow/recording', { params: { id: 'f1' } });
  // @ts-expect-error a required query
  await http.get('/flows/search');
  // @ts-expect-error a body field the schema doesn't have
  await http.post('/flows/:flow/publish', { params: { flow: 'f1' }, body: { title: 'x' } });
  // @ts-expect-error no DELETE at /flows
  await http.delete('/flows');
  // @ts-expect-error a stream is read by the stream clients
  await http.get('/flows/:flow/progress', { params: { flow: 'f1' } });

  const withFallback = defineClient(api, {
    baseUrl: '/api',
    fallback: () => ({ code: 'unreachable', text: 'Try again' }),
  });
  const checked = await withFallback.get('/health');

  if (!checked.ok) {
    expect<string>(checked.error.text);
  }

  expect<string>(
    createHref<typeof api>('/api')('/flows/:flow/recording', { params: { flow: 'f1' } }),
  );
}

/* Streams */

export function streams() {
  const open = defineStreamClient(api, { baseUrl: '/api' });

  open('/flows/:flow/progress', {
    params: { flow: 'f1' },
    events: {
      progress: (data) => expect<number>(data.done),
      done: (data) => expect<string>(data.createdAt),
    },
  });

  // @ts-expect-error not a stream
  open('/flows', { events: {} });

  const once = defineStreamCalls(api, { baseUrl: '/api' });

  return once.get('/flows/:flow/progress', { params: { flow: 'f1' }, events: {} });
}
