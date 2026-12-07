import * as z from 'zod';

import { createHref } from './client.js';
import type { Client, Fallback } from './client.js';
import { bytes, contract, formData, group, json, noBody, stream } from './contract.js';
import type { RequestOf, ResponseOf } from './server.js';
import type { StreamCalls, StreamClient } from './stream.js';
import type { Address, ErrorOf, EventOf, OperationAt, Result } from './types.js';

// What a contract makes of its operations, for TypeScript. A type check alone: nothing runs.
type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : never) : never;

declare function expect<T>(value: T): void;

const Problem = z.object({ code: z.string() });
const Flow = z.object({ id: z.string(), name: z.string(), createdAt: z.iso.datetime() });
const Conflict = z.object({ code: z.literal('conflict'), version: z.number() });

interface Progress {
  readonly done: number;
}

const flows = group({
  list: {
    method: 'GET',
    path: '/flows',
    query: z.object({
      page: z.coerce.number<number>().optional(),
      tag: z.array(z.string()).optional(),
    }),
    responses: { 200: z.array(Flow) },
  },
  publish: {
    method: 'POST',
    path: '/flows/:flow/publish',
    headers: z.object({ 'x-tenant-id': z.string() }),
    body: z.object({ note: z.string().optional() }),
    responses: { 200: Flow, 202: noBody(), 409: Conflict },
  },
  remove: {
    method: 'DELETE',
    path: '/flows/:flow',
    params: z.object({ flow: z.uuid() }),
    responses: { 204: noBody(), 404: json<{ code: 'missing' }>() },
  },
  progress: {
    method: 'GET',
    path: '/flows/:flow/progress',
    responses: { 200: stream({ progress: json<Progress>(), done: Flow }) },
  },
  recording: { method: 'GET', path: '/flows/:flow/recording', responses: { 200: bytes() } },
  upload: { method: 'POST', path: '/flows/import', body: formData(), responses: { 201: Flow } },
});

const api = contract({
  routes: {
    flows,
    health: group({ check: { method: 'GET', path: '/health', responses: { 200: json<'ok'>() } } }),
  },
  commonResponses: { 400: Problem, 401: Problem, 404: Problem },
  headers: z.object({ 'x-language': z.enum(['en', 'ro']) }),
});

type Api = typeof api;

// Every operation by its address, the nested groups' too.
true satisfies Same<
  Address<Api>,
  | 'GET /flows'
  | 'POST /flows/:flow/publish'
  | 'DELETE /flows/:flow'
  | 'GET /flows/:flow/progress'
  | 'GET /flows/:flow/recording'
  | 'POST /flows/import'
  | 'GET /health'
>;

declare const http: Client<Api, 'x-language'>;
declare const strict: Client<Api>;

// The query is optional when nothing in it is required; its numbers stay numbers.
void http.get('/flows');
void http.get('/flows', { query: { page: 2, tag: ['a'] } });
// @ts-expect-error A page is a number.
void http.get('/flows', { query: { page: 'two' } });

// The path's params, from the path alone or by their schema.
void http.post('/flows/:flow/publish', {
  params: { flow: 'f1' },
  headers: { 'x-tenant-id': 't1' },
  body: {},
});
// @ts-expect-error The path names `flow`.
void http.post('/flows/:flow/publish', { params: {}, headers: { 'x-tenant-id': 't1' }, body: {} });
// @ts-expect-error The operation's own header is required.
void http.post('/flows/:flow/publish', { params: { flow: 'f1' }, body: {} });

// A header the client gives itself may be left out; one it doesn't give may not.
void http.get('/health');
// @ts-expect-error This client doesn't give `x-language`.
void strict.get('/health');
void strict.get('/health', { headers: { 'x-language': 'ro' } });
// @ts-expect-error Not one of the languages.
void strict.get('/health', { headers: { 'x-language': 'fr' } });

// An address of another method, or a stream, isn't called.
// @ts-expect-error No GET at that address.
void http.get('/flows/import');
// @ts-expect-error A stream is opened by the stream client.
void http.get('/flows/:flow/progress', { params: { flow: 'f1' } });

// An upload is FormData.
void http.post('/flows/import', { body: new FormData() });

// The result: successes by status, the operation's errors and the common ones.
declare const published: Result<OperationAt<Api, 'POST /flows/:flow/publish'>>;

if (published.ok) {
  if (published.status === 200) {
    expect<string>(published.data.name);
  } else {
    true satisfies Same<typeof published.status, 202>;
    true satisfies Same<typeof published.data, undefined>;
  }
} else if (published.kind === 'refused') {
  true satisfies Same<typeof published.status, 400 | 401 | 404 | 409>;

  if (published.status === 409) {
    expect<number>(published.error.version);
  } else {
    expect<string>(published.error.code);
  }
} else if (published.kind === 'unexpected') {
  expect<number>(published.status);
}

// The operation's 404 wins over the common one.
declare const removed: Result<OperationAt<Api, 'DELETE /flows/:flow'>>;

if (!removed.ok && removed.kind === 'refused' && removed.status === 404) {
  true satisfies Same<typeof removed.error, { code: 'missing' }>;
}

// A file is a Blob.
declare const recording: Result<OperationAt<Api, 'GET /flows/:flow/recording'>>;

if (recording.ok) {
  true satisfies Same<typeof recording.data, Blob>;
}

// A stream's handlers get each event's data.
declare const open: StreamClient<Api, 'x-language'>;

open('/flows/:flow/progress', {
  params: { flow: 'f1' },
  events: {
    progress: (data) => expect<number>(data.done),
    done: (data) => expect<string>(data.id),
  },
});

// @ts-expect-error Only streams are opened.
open('/flows', { events: {} });

// A handler gets each part's output and answers a declared status.
type Publish = OperationAt<Api, 'POST /flows/:flow/publish'>;

declare const request: RequestOf<Publish>;

true satisfies Same<typeof request.params, { readonly flow: string }>;
expect<string>(request.headers['x-tenant-id']);
expect<'en' | 'ro'>(request.headers['x-language']);
expect<string | undefined>(request.body.note);

({ status: 202, body: undefined }) satisfies ResponseOf<Publish>;
({ status: 409, body: { code: 'conflict', version: 2 } }) satisfies ResponseOf<Publish>;
// @ts-expect-error 418 isn't declared.
({ status: 418, body: undefined }) satisfies ResponseOf<Publish>;

declare const removal: RequestOf<OperationAt<Api, 'DELETE /flows/:flow'>>;

true satisfies Same<typeof removal.params, { flow: string }>;
true satisfies Same<typeof removal.query, undefined>;

/* Each failure carries the contract's error body on a client with a fallback. */

declare const filled: Client<Api, 'x-language', { code: string }>;
declare const bare: Client<Api, 'x-language'>;

void filled.get('/health').then((result) => {
  if (!result.ok) {
    expect<string>(result.error.code);

    if (result.kind === 'network') {
      expect<string>(result.message);
    }
  }
});

void bare.get('/health').then((result) => {
  if (!result.ok && result.kind === 'network') {
    // @ts-expect-error Without a fallback a network failure has no error body.
    expect<unknown>(result.error);
  }
});

true satisfies Same<ErrorOf<Api>, { code: string }>;

expect<Fallback<Api>>((failure) => ({ code: failure.kind }));

/* An optional body, params by name, links and streams read once. */

const Chat = z.object({ id: z.uuid(), title: z.string() });

const chats = contract({
  routes: {
    chats: group({
      close: {
        method: 'POST',
        path: '/chats/:chatId/close',
        body: z.object({ reason: z.string() }).optional(),
        responses: { 200: Chat },
      },
      message: {
        method: 'POST',
        path: '/chats/:chatId/messages',
        body: z.object({ text: z.string() }),
        responses: { 200: stream({ delta: json<{ text: string }>(), done: Chat }) },
      },
      page: {
        method: 'GET',
        path: '/chats/:chatId/pages/:page',
        params: z.object({ chatId: z.uuid(), page: z.coerce.number<number>() }),
        query: z.object({ size: z.number().optional() }),
        responses: { 200: bytes() },
      },
      transcript: {
        method: 'GET',
        path: '/chats/:chatId/transcript/:format',
        responses: { 200: bytes() },
      },
    }),
  },
  commonResponses: { 404: Problem },
  params: { chatId: z.uuid(), format: z.enum(['txt', 'pdf']) },
});

type Chats = typeof chats;

declare const chatHttp: Client<Chats>;

// A body that may be `undefined` may be left out.
void chatHttp.post('/chats/:chatId/close', { params: { chatId: 'c1' } });
void chatHttp.post('/chats/:chatId/close', { params: { chatId: 'c1' }, body: { reason: 'done' } });

// The contract's schema of a param by its name types it: here, one of the formats.
void chatHttp.get('/chats/:chatId/transcript/:format', { params: { chatId: 'c1', format: 'pdf' } });
// @ts-expect-error Not one of the formats.
void chatHttp.get('/chats/:chatId/transcript/:format', { params: { chatId: 'c1', format: 'doc' } });

declare const transcript: RequestOf<OperationAt<Chats, 'GET /chats/:chatId/transcript/:format'>>;

true satisfies Same<
  typeof transcript.params,
  { readonly chatId: string; readonly format: 'txt' | 'pdf' }
>;

// A link takes params and a query, nothing a request alone carries.
const href = createHref<Chats>('/api');

void href('/chats/:chatId/pages/:page', { params: { chatId: 'c1', page: 2 }, query: { size: 1 } });
// @ts-expect-error The params are required.
void href('/chats/:chatId/pages/:page');
// @ts-expect-error A POST isn't linked to.
void href('/chats/:chatId/close', { params: { chatId: 'c1' } });

// A stream read once: any method, a handler per event.
declare const calls: StreamCalls<Chats, never, { code: string }>;

void calls
  .post('/chats/:chatId/messages', {
    params: { chatId: 'c1' },
    body: { text: 'hi' },
    events: {
      delta: (data) => expect<string>(data.text),
      done: (data) => expect<string>(data.title),
    },
  })
  .then((result) => {
    if (result.ok) {
      true satisfies Same<typeof result.data, undefined>;
    } else {
      expect<string>(result.error.code);
    }
  });

// @ts-expect-error A call that isn't a stream isn't read as one.
void calls.post('/chats/:chatId/close', { params: { chatId: 'c1' }, events: {} });
// @ts-expect-error A stream isn't called by the client.
void chatHttp.post('/chats/:chatId/messages', { params: { chatId: 'c1' }, body: { text: 'a' } });

// What the server sends: each event with the data its schema takes.
type MessageEvent = EventOf<OperationAt<Chats, 'POST /chats/:chatId/messages'>>;

({ event: 'delta', data: { text: 'a' } }) satisfies MessageEvent;
// @ts-expect-error A delta's text is a string.
({ event: 'delta', data: { text: 1 } }) satisfies MessageEvent;
