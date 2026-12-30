import type { Entry, EventData, HttpMethod, Problem } from '../contract/contract.js';
import { entryAt } from '../contract/entries.js';
import { readProblem } from '../contract/problem.js';
import { check, isSchema } from '../contract/schema.js';
import type { Issue } from '../contract/schema.js';
import type { AnyApi } from '../contract/types.js';
import { createSseReader } from '../sse.js';
import { parseSetCookie } from './cookies.js';
import type { ClientCookies } from './cookies.js';
import type { Failure, Invalid, Unanswered } from './types.js';

/*
 * What a client's calls and its subscriptions share, internal: a request sent, its answer read
 * as a result, a failure given its problem, a stream's events handed to their handlers. The
 * entries export what is built on it.
 */

/* A request: its address, query and headers, the web's URL and Headers alone. */

/** The path with its `:name` segments filled in, encoded so `/` or `?` in a value can't change the route. */
export function fillPath(path: string, params: object | undefined): string {
  const values = (params ?? {}) as Record<string, unknown>;

  return path.replaceAll(/:([^/]+)/g, (_match, name: string) => {
    const value = values[name];

    if (value === undefined || value === null || value === '') {
      throw new TypeError(`${path}: the param "${name}" is missing`);
    }

    // A param a schema reads may be any value with a string form of its own (a number, a Date):
    // the contract's types decide what a call gives.
    // oxlint-disable-next-line typescript/no-base-to-string
    return encodeURIComponent(String(value));
  });
}

/**
 * The query as a string, without `?`. A list is its key repeated (`tag=a&tag=b`), a date its ISO
 * string; `undefined`, `null` and `''` aren't sent. An object can't be a value: a query is flat.
 */
export function queryString(query: object | undefined): string {
  const search = new URLSearchParams();

  for (const [name, value] of Object.entries(query ?? {})) {
    for (const item of Array.isArray(value) ? value : [value]) {
      const text = queryValue(name, item);

      if (text !== undefined) {
        search.append(name, text);
      }
    }
  }

  return search.toString();
}

function queryValue(name: string, value: unknown): string | undefined {
  if (value === undefined || value === null || value === '') {
    return undefined;
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (typeof value === 'object') {
    throw new TypeError(`The query's "${name}" is an object: a query is flat`);
  }

  // What is left is written as it is: a string, a number, a boolean.
  const plain = value as string | number | boolean | bigint;

  return String(plain);
}

/**
 * The headers of a call over the client's own and its cookies: a call's value wins, `undefined`
 * isn't sent.
 */
export async function joinHeaders(
  own: (() => HeadersInit | Promise<HeadersInit>) | undefined,
  cookies: ClientCookies | undefined,
  call: object | undefined,
): Promise<Headers> {
  const headers = new Headers(await own?.());
  const cookie = await cookies?.get?.();

  if (cookie) {
    headers.set('cookie', cookie);
  }

  for (const [name, value] of Object.entries(call ?? {})) {
    if (value !== undefined && value !== null) {
      headers.set(name, String(value));
    }
  }

  return headers;
}

/** Headers as a plain object with lowercase names, as a schema checks them. */
function headerObject(headers: Headers): Record<string, string> {
  return Object.fromEntries(headers.entries());
}

export function joinUrl(baseUrl: string, path: string, search: string): string {
  return baseUrl.replace(/\/+$/, '') + path + (search ? `?${search}` : '');
}

/* A call. */

/** What every call of a client is made with. */
export interface CallSettings {
  readonly baseUrl: string;
  readonly headers?: (() => HeadersInit | Promise<HeadersInit>) | undefined;
  readonly init?: RequestInit | undefined;
  readonly fetch?: typeof fetch | undefined;
  readonly validate?: AnyApi | undefined;
  readonly requestIdHeader?: string | undefined;
  readonly fallback?: ((failure: Unanswered) => unknown) | undefined;
  readonly cookies?: ClientCookies | undefined;
  readonly onResponse?: ((response: Response) => void | Promise<void>) | undefined;
  readonly onFailure?: ((failure: Failure) => void | Promise<void>) | undefined;
}

/** A call's input before the contract's types are put on it. */
export interface LooseInput {
  readonly params?: object | undefined;
  readonly query?: object | undefined;
  readonly headers?: object | undefined;
  readonly body?: unknown;
  readonly signal?: AbortSignal | undefined;
  readonly init?: RequestInit | undefined;
  readonly events?: Handlers | undefined;
}

/*
 * A success of any status and body, before the client is cast to the contract's types.
 * `Success<never>` would be `never` itself: it maps over the statuses of `never`.
 */
export type AnySuccess = { readonly ok: true; readonly status: number; readonly data: unknown };

export type Sent =
  | { readonly response: Response; readonly entry: Entry | undefined }
  | { readonly failure: Failure };

/**
 * The request sent: checked first on a client that checks, then given to `fetch`, then its
 * response to `onResponse`. A network error is a failure; anything else that stops it (an abort,
 * a framework ending a render, what `headers`, `cookies` or `onResponse` throws) is rethrown as
 * it is.
 */
export async function send(
  settings: CallSettings,
  method: HttpMethod,
  path: string,
  input: LooseInput,
  accept: string,
): Promise<Sent> {
  const entry = settings.validate && entryAt(settings.validate, method, path);
  const headers = await joinHeaders(settings.headers, settings.cookies, input.headers);

  if (entry) {
    const invalid = await checkRequest(entry, input, headers);

    if (invalid) {
      return { failure: invalid };
    }
  }

  const url = joinUrl(settings.baseUrl, fillPath(path, input.params), queryString(input.query));
  let body: BodyInit | undefined;

  if (!headers.has('accept')) {
    headers.set('accept', accept);
  }

  if (input.body instanceof FormData) {
    body = input.body;
  } else if (input.body !== undefined) {
    body = JSON.stringify(input.body);
    headers.set('content-type', 'application/json');
  }

  let response: Response;

  try {
    response = await (settings.fetch ?? globalThis.fetch)(url, {
      ...settings.init,
      ...input.init,
      method,
      headers,
      ...(body !== undefined && { body }),
      ...(input.signal && { signal: input.signal }),
    });
  } catch (error) {
    return { failure: networkFailure(error, input.signal) };
  }

  // Outside the `try`: the hooks' own TypeError is a bug of the app, not the network's.
  await handBack(settings.cookies, response);
  await settings.onResponse?.(response);

  return { response, entry };
}

/** Each cookie the response sets, in order, to the client's `cookies.set`. */
async function handBack(cookies: ClientCookies | undefined, response: Response): Promise<void> {
  if (!cookies?.set) {
    return;
  }

  for (const line of response.headers.getSetCookie()) {
    const cookie = parseSetCookie(line);

    if (cookie) {
      await cookies.set(cookie);
    }
  }
}

/**
 * Fetch's network error, a TypeError, as a failure. Anything else stopped the request (an
 * AbortError from a signal, a framework ending a render) and is rethrown as itself.
 */
function networkFailure(error: unknown, signal: AbortSignal | undefined): Failure {
  if (!(error instanceof TypeError) || signal?.aborted) {
    throw error;
  }

  return { ok: false, kind: 'network', message: error.message };
}

/**
 * The answer as a result: by the operation's responses on a client that checks, else a success
 * for a 2xx, a JSON error as refused and anything else as unexpected. A body the network cut
 * after its headers is a `network` failure, as a request that got none.
 */
export async function answer(
  settings: CallSettings,
  response: Response,
  entry: Entry | undefined,
  signal: AbortSignal | undefined,
): Promise<AnySuccess | Failure> {
  let read: Read;

  try {
    read = await readBody(response);
  } catch (error) {
    return networkFailure(error, signal);
  }

  const requestId = response.headers.get(settings.requestIdHeader ?? 'x-request-id') ?? undefined;
  const marks = requestId === undefined ? {} : { requestId };

  if (entry) {
    return byContract(entry, response.status, read, marks);
  }

  if (response.ok) {
    return { ok: true, status: response.status, data: read.data };
  }

  // Without the contract the statuses it declares aren't known here. A server that checks its
  // responses answers only those, so a problem is one of them; any other error came from
  // something else on the way (a proxy's page, a gateway's JSON).
  return read.problem
    ? ({
        ok: false,
        kind: 'refused',
        status: response.status,
        error: read.data,
        ...marks,
      } as unknown as Failure)
    : { ok: false, kind: 'unexpected', status: response.status, error: read.data, ...marks };
}

/**
 * A failure as it is given: one the server sent no problem for gets the `fallback`'s, then
 * `onFailure` sees it. What either throws replaces the result.
 */
export async function settle(settings: CallSettings, failure: Failure): Promise<Failure> {
  const given =
    settings.fallback && failure.kind !== 'refused'
      ? ({ ...failure, error: await settings.fallback(failure) } as Failure)
      : failure;

  await settings.onFailure?.(given);

  return given;
}

async function checkRequest(
  entry: Entry,
  input: LooseInput,
  headers: Headers,
): Promise<Invalid | undefined> {
  const parts: [Invalid['part'], unknown, unknown][] = [
    ['params', entry.params, input.params ?? {}],
    ['query', entry.query, input.query ?? {}],
    ['headers', entry.headers, headerObject(headers)],
    ['body', entry.body, input.body],
  ];

  for (const [part, schema, value] of parts) {
    if (isSchema(schema)) {
      const checked = await check(schema, value);

      if (!checked.ok) {
        return { ok: false, kind: 'invalid', part, issues: checked.issues };
      }
    }
  }

  return undefined;
}

interface Read {
  readonly data: unknown;
  /** The body parsed as JSON. */
  readonly json: boolean;
  /** An RFC 9457 problem: `application/problem+json`, with a code; `data` has its detail. */
  readonly problem?: boolean;
  /** A JSON body that didn't parse. */
  readonly broken?: Issue;
}

/**
 * The body: JSON parsed, a success that isn't JSON as a `Blob` (a file), an error that isn't as
 * its text; nothing, 204 and an empty body as `undefined`.
 */
async function readBody(response: Response): Promise<Read> {
  if (response.status === 204 || response.status === 205 || response.status === 304) {
    return { data: undefined, json: false };
  }

  const type = response.headers.get('content-type') ?? '';

  if (/\bjson\b/i.test(type)) {
    const text = await response.text();

    if (text === '') {
      return { data: undefined, json: false };
    }

    try {
      const data = JSON.parse(text) as unknown;
      const problem = problemOf(type, data);

      return problem ? { data: problem, json: true, problem: true } : { data, json: true };
    } catch (error) {
      return { data: text, json: false, broken: { message: String(error), path: [] } };
    }
  }

  if (response.ok) {
    const blob = await response.blob();

    return { data: blob.size === 0 ? undefined : blob, json: false };
  }

  const text = await response.text();

  return { data: text === '' ? undefined : text, json: false };
}

/** An RFC 9457 problem of this API: its media type, and a problem's members. */
function problemOf(type: string, data: unknown): Problem | undefined {
  return /^application\/problem\+json\b/i.test(type) ? readProblem(data) : undefined;
}

/** A response read by the operation's responses: its status declared, its body checked. */
async function byContract(
  entry: Entry,
  status: number,
  read: Read,
  marks: { requestId?: string },
): Promise<AnySuccess | Failure> {
  const declared = entry.answers[status];

  if (declared === undefined) {
    return { ok: false, kind: 'unexpected', status, error: read.data, ...marks };
  }

  let data = read.data;

  if (read.broken) {
    return { ok: false, kind: 'invalid', part: 'response', status, issues: [read.broken] };
  }

  // An error the operation declares: its body is a problem with one of its codes. A success is
  // its body: the contract lets no status be both.
  if (declared.kind === 'refusal') {
    const code = (read.data as { code?: unknown } | undefined)?.code;

    if (!read.problem || !declared.codes.includes(code as string)) {
      return { ok: false, kind: 'unexpected', status, error: read.data, ...marks };
    }

    return { ok: false, kind: 'refused', status, error: read.data, ...marks } as unknown as Failure;
  }

  if (declared.kind === 'schema') {
    const checked = await check(declared.schema, read.data);

    if (!checked.ok) {
      return { ok: false, kind: 'invalid', part: 'response', status, issues: checked.issues };
    }

    data = checked.value;
  } else if (declared.kind === 'none') {
    data = undefined;
  }

  return { ok: true, status, data };
}

/* A stream of events. */

export type Handlers = Readonly<Record<string, ((data: unknown) => void) | undefined>>;

/**
 * A function that hands each event to its handler, one after another in the server's order: its
 * data parsed as JSON and, on a client that checks, passed through the event's schema. An event
 * whose data isn't JSON, or isn't what its schema says, is dropped; so is one the contract
 * doesn't name, on a client that checks, and every one once `signal` is aborted. What a handler throws goes to `onError`, and the next
 * event to its handler all the same. `settled()` waits for the events handed so far.
 */
export function eventDispatcher(
  schemas: Readonly<Record<string, EventData>> | undefined,
  handlers: Handlers,
  signal: AbortSignal,
  onError: (error: unknown) => void,
) {
  const dispatch = async (name: string, data: string) => {
    const handle = handlers[name];

    // Events read before the stream was closed wait in the queue: once it is, none is handed on.
    if (!handle || signal.aborted) {
      return;
    }

    let json: unknown;

    try {
      json = JSON.parse(data);
    } catch {
      return;
    }

    const schema = schemas?.[name];

    if (schema === undefined) {
      // A checking client knows every event: one the contract doesn't name is dropped.
      if (!schemas) {
        handle(json);
      }

      return;
    }

    const checked = await check(schema, json);

    if (checked.ok && !signal.aborted) {
      handle(checked.value);
    }
  };

  let queue = Promise.resolve();

  return {
    // One after another: a schema may check asynchronously, and the order is the server's. The
    // queue never rejects: one failed handler would otherwise silence every event after it.
    push: (event: { readonly event: string; readonly data: string }) => {
      queue = queue.then(() => dispatch(event.event, event.data)).catch(onError);
    },
    settled: () => queue,
  };
}

/** The schemas of a stream's events by name, when the client checks; `undefined` when it doesn't. */
export function eventSchemas(
  api: AnyApi | undefined,
  method: HttpMethod,
  path: string,
): Readonly<Record<string, EventData>> | undefined {
  if (!api) {
    return undefined;
  }

  for (const declared of Object.values(entryAt(api, method, path).answers)) {
    if (declared.kind === 'stream') {
      return declared.events;
    }
  }

  throw new TypeError(`${method} ${path} doesn't answer a stream of events`);
}

/**
 * A call's stream read to its end, each event handed to its handler. The result comes when it
 * ends: a success with nothing in it, since the events went to their handlers; a stream the
 * network cut is a `network` failure after the events that came. A stopped one rejects, and so
 * does one whose handler threw, with the first error, once every event is handed on.
 */
export async function readEvents(
  settings: CallSettings,
  response: Response & { readonly body: ReadableStream<Uint8Array> },
  schemas: Readonly<Record<string, EventData>> | undefined,
  handlers: Handlers,
  signal: AbortSignal | undefined,
): Promise<AnySuccess | Failure> {
  let thrown: { readonly error: unknown } | undefined;
  const events = eventDispatcher(
    schemas,
    handlers,
    signal ?? new AbortController().signal,
    (error) => {
      thrown ??= { error };
    },
  );
  const feed = createSseReader({ onEvent: events.push });
  // A handler's error is the caller's, as if the handler had been called by its own code.
  const settled = async () => {
    await events.settled();

    if (thrown) {
      throw thrown.error;
    }
  };

  try {
    const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();

    for (;;) {
      const chunk = await reader.read();

      if (chunk.done) {
        break;
      }

      feed(chunk.value);
    }
  } catch (error) {
    const failure = networkFailure(error, signal);

    await settled();

    return settle(settings, failure);
  }

  await settled();

  return { ok: true, status: response.status, data: undefined };
}
