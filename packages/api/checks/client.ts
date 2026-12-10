import type * as z from 'zod';

import type { JoinApis, Problem } from '@jobber-space/api';
import { defineContracts } from '@jobber-space/api';
import { createHref, defineClient } from '@jobber-space/api/client';
import type {
  CallInputOf,
  ClientCookies,
  DataOf,
  ResultOf,
  SetCookie,
} from '@jobber-space/api/client';

import { api, expect, loose } from './contract.ts';
import type { Flow, merging, Same } from './contract.ts';

// What the client makes of a contract, for TypeScript: type checks alone, nothing runs.

const http = defineClient<typeof api>()({ baseUrl: '/api' });

export function checking() {
  // A checking client is given the API it is a client of, or nothing at run time.
  defineClient<typeof api>()({ baseUrl: '/api', validate: api });
  defineClient<typeof api>()({ baseUrl: '/api', validate: Math.random() > 0.5 ? api : undefined });

  // @ts-expect-error the schemas of another API
  defineClient<typeof api>()({ baseUrl: '/api', validate: defineContracts([loose], {}) });

  // A client named by no API calls nothing.
  // @ts-expect-error no address is of no API
  void defineClient()({ baseUrl: '/api' }).get('/health');
}

export async function uploads() {
  // An upload the server reads as it comes is sent as any other: a `FormData`.
  await http.post('/flows/import/stream', { body: new FormData() });

  // @ts-expect-error an upload is a FormData, not its fields
  await http.post('/flows/import/stream', { body: { name: 'x' } });
}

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
    expect<Same<typeof published.error, Problem<'flows.publish.empty' | 'flows.closed'>>>(true);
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
  // @ts-expect-error a stream's call needs its handlers
  await http.get('/flows/:flow/progress', { params: { flow: 'f1' } });
  // @ts-expect-error only a stream's call takes handlers
  await http.get('/flows', { events: {} });

  // A stream read to its end: each event to its handler, nothing left in the success.
  const progress = await http.get('/flows/:flow/progress', {
    params: { flow: 'f1' },
    events: {
      progress: (data) => expect<number>(data.done),
      // @ts-expect-error an event the stream doesn't send
      paused: () => {},
    },
  });

  if (progress.ok) {
    expect<Same<typeof progress.data, undefined>>(true);
  }

  const withFallback = defineClient<typeof api>()({
    baseUrl: '/api',
    fallback: () => ({ code: 'unreachable', detail: 'Try again' }),
  });
  const checked = await withFallback.get('/health');

  if (!checked.ok) {
    expect<string>(checked.error.detail);
    // @ts-expect-error the RFC's `detail`, not a `text`
    expect(checked.error.text);
  }

  expect<string>(
    createHref<typeof api>('/api')('/flows/:flow/recording', { params: { flow: 'f1' } }),
  );
}

export async function throwing() {
  // A client that throws: every call gives the data of a success, each of them by status.
  const loud = defineClient<typeof api>()({ baseUrl: '/api', throw: true });
  const flows = await loud.get('/flows', { query: { page: 2 } });

  expect<string>(flows[0]!.name);

  const published = await loud.post('/flows/:flow/publish', { params: { flow: 'f1' }, body: {} });

  expect<Same<typeof published, z.output<typeof Flow> | undefined>>(true);
  expect<Same<Awaited<ReturnType<typeof loud.get<'/health'>>>, 'ok'>>(true);

  // `throw: false` is a client that gives results, as one without it.
  const quiet = await defineClient<typeof api>()({ baseUrl: '/api', throw: false }).get('/health');

  expect<boolean>(quiet.ok);

  // A `throw` known only at run time gives either.
  const either = await defineClient<typeof api>()({
    baseUrl: '/api',
    throw: Math.random() > 0.5,
  }).get('/health');

  // @ts-expect-error it may be a result
  expect<Same<typeof either, 'ok'>>(true);
  expect<'ok' | boolean>(typeof either === 'string' ? either : either.ok);

  // @ts-expect-error a call has no `throw` of its own: a client that throws is another client
  await http.get('/health', { throw: true });

  // @ts-expect-error a param the path doesn't have, on a client that throws too
  await loud.get('/flows/:flow/recording', { params: { id: 'f1' } });
}

// A call's types by its address, for a form's input, a loader's data, a Server Action's result.
export function byAddress(
  input: CallInputOf<typeof api, 'POST', '/flows/:flow/publish'>,
  result: ResultOf<typeof api, 'GET', '/flows'>,
  data: DataOf<typeof api, 'GET', '/flows'>,
) {
  expect<string | number>(input.params.flow);
  expect<Same<typeof data, z.output<typeof Flow>[]>>(true);

  if (result.ok) {
    expect<Same<typeof result.data, typeof data>>(true);
  }

  // @ts-expect-error no such path
  expect<ResultOf<typeof api, 'GET', '/flow'>>(result);
}

export async function merged() {
  const http = defineClient<typeof merging>()({ baseUrl: '/api' });
  const a = await http.get('/a');
  const b = await http.get('/b');

  // An operation's codes add to the common ones of their status; one with none has the common.
  if (!a.ok && a.kind === 'refused') {
    expect<Same<typeof a.error.code, 'errors.session-required' | 'a.expired'>>(true);
  }

  if (!b.ok && b.kind === 'refused') {
    expect<Same<typeof b.error.code, 'errors.session-required'>>(true);
  }

  // The modules' APIs as one: each operation keeps its own API's common codes.
  const both = defineClient<JoinApis<[typeof api, typeof merging]>>()({ baseUrl: '/api' });
  const flows = await both.get('/flows');
  const joined = await both.get('/a');

  if (!flows.ok && flows.kind === 'refused') {
    expect<'flows.list.forbidden' | 'errors.validation' | 'errors.session-required'>(
      flows.error.code,
    );
  }

  if (!joined.ok && joined.kind === 'refused') {
    expect<Same<typeof joined.error.code, 'errors.session-required' | 'a.expired'>>(true);
  }

  // @ts-expect-error an address of neither API
  await both.get('/c');
}

export async function typedFallback() {
  type AppCode = 'errors.network' | 'errors.unknown';

  // The problem every failure carries is what the fallback returns, awaited.
  const http = defineClient<typeof api>()({
    baseUrl: '/api',
    fallback: async (failure): Promise<Problem<AppCode>> => ({
      code: failure.kind === 'network' ? 'errors.network' : 'errors.unknown',
      detail: 'Try again',
    }),
  });
  const result = await http.get('/health');

  if (!result.ok && result.kind !== 'refused') {
    expect<Same<typeof result.error, Problem<AppCode>>>(true);
  }
}

// A page's cookies, as a server's framework keeps them: a header to send, each cookie set back.
declare const jar: {
  toString(): string;
  set(cookie: {
    name: string;
    value: string;
    maxAge?: number;
    expires?: Date | number;
    path?: string;
    domain?: string;
    secure?: boolean;
    httpOnly?: boolean;
    sameSite?: 'strict' | 'lax' | 'none' | boolean;
    partitioned?: boolean;
    priority?: 'low' | 'medium' | 'high';
  }): void;
};

export function cookies() {
  defineClient<typeof api>()({
    baseUrl: 'http://localhost:4000/api',
    cookies: { get: () => jar.toString(), set: (cookie) => jar.set(cookie) },
  });

  // Either alone: a render that sends the cookies and sets none.
  defineClient<typeof api>()({ baseUrl: '/api', cookies: { get: async () => undefined } });

  expect<ClientCookies>({ set: async (cookie: SetCookie) => expect<string>(cookie.value) });

  defineClient<typeof api>()({
    baseUrl: '/api',
    // @ts-expect-error the Cookie header is a string
    cookies: { get: () => ({ session: 's1' }) },
  });
}
