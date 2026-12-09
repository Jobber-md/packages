import type { Api, Contract, Entry, Operation } from '../contract/contract.js';
import { check, isSchema } from '../contract/schema.js';
import type { Issue, Schema } from '../contract/schema.js';
import { Refusal, routesOf } from './context.js';
import type { Connection, Exchange, RequestOf, Route, Routes, ServerOptions } from './context.js';
import { undone } from './helpers.js';
import { rateHeaders } from './limits.js';
import {
  answer,
  InvalidRequest,
  problemResponse,
  refuse,
  ServerRefusal,
  statusProblem,
} from './response.js';
import type { Settings } from './response.js';
import { openUpload } from './upload.js';
import type { Upload } from './upload.js';

const MiB = 1024 * 1024;

/** Each request the server answers, as it knows it: its id, and what its adapter gave. */
const exchanges = new WeakMap<Request, Exchange>();

/**
 * What the server knows of a request it answers: its id, the caller's address and host, as the
 * adapter gave them. For the app's hooks and handlers; a programming error for a request the
 * server isn't answering.
 */
export function exchangeOf(request: Request): Exchange {
  const known = exchanges.get(request);

  if (!known) {
    throw new TypeError('The server is not answering this request');
  }

  return known;
}

/** A caller's id is taken only when it fits: visible ASCII, short, nothing a log line could break on. */
const FITTING_ID = /^[\x21-\x7e]{1,128}$/;

/**
 * The request's id, known to the server's hooks, set on its answer's headers. A request already
 * known keeps its id: an app gives it once, before the module whose server answers it.
 */
export function exchange(
  request: Request,
  connection: Connection | undefined,
  header: string,
  headers: Headers,
): void {
  const known = exchanges.get(request);

  if (known) {
    headers.set(header, known.id);

    return;
  }

  const given = request.headers.get(header);
  const id = given !== null && FITTING_ID.test(given) ? given : crypto.randomUUID();

  exchanges.set(request, { ...connection, id });
  headers.set(header, id);
}

/* The app's operations: each module's routes bound to its options, one router for them all. */

/** An operation the app may run: its entry, its handler, and its module's options. */
export interface Bound {
  readonly entry: Entry;
  readonly handle: Route['handle'];
  readonly options: ServerOptions<unknown>;
}

/**
 * A module's routes, each bound to its operation and the module's options. An operation without
 * a route, a route of an operation outside the API, or two for one, throw here, as the module
 * joins its app.
 */
export function bind<Ctx>(
  options: ServerOptions<Ctx>,
  api: Api,
  routes: readonly Routes<Contract, Ctx>[],
): Bound[] {
  const handlers = new Map<Entry, Route['handle']>();
  const problems: string[] = [];
  // A route is of the very operation the API was joined from, not of another at its address.
  const byOperation = new Map(
    api.contracts
      .flat()
      .map((operation) => [operation, api.operations[`${operation.method} ${operation.path}`]!]),
  );

  for (const route of routes.flatMap((one) => routesOf(one))) {
    const entry = byOperation.get(route.operation);
    const address = `${route.operation.method} ${route.operation.path}`;

    if (!entry) {
      problems.push(`${address} has a route, and isn't in the API's contracts`);
    } else if (handlers.has(entry)) {
      problems.push(`${address} has two routes`);
    } else {
      handlers.set(entry, route.handle);
    }
  }

  for (const entry of byOperation.values()) {
    if (!handlers.has(entry)) {
      problems.push(`${entry.address} has no route`);
    }
  }

  if (problems.length > 0) {
    throw new TypeError(`The API's routes don't match its contracts:\n${problems.join('\n')}`);
  }

  const loose = options as ServerOptions<unknown>;

  return [...handlers].map(([entry, handle]) => ({ entry, handle, options: loose }));
}

/** Where a request goes: an operation and its params, an address by other methods, or none. */
export type Found =
  | {
      readonly kind: 'operation';
      readonly bound: Bound;
      readonly params: Record<string, string>;
      readonly url: URL;
      /** A HEAD is its GET without the body. */
      readonly head: boolean;
    }
  | { readonly kind: 'methods'; readonly allowed: readonly string[] }
  | { readonly kind: 'none' };

/** Every operation of the app, by its method and path under the prefix. */
export interface Router {
  find(request: Request): Found;
}

/** The app's router: exact segments before params, a path matched only against routes of as many segments. */
export function createRouter(operations: readonly Bound[], prefix = ''): Router {
  const cut = prefix.replace(/\/+$/, '');
  // Exact segments before params: `/flows/drafts` before `/flows/:flow`.
  const patterns = operations
    .map((bound) => patternOf(bound))
    .toSorted(
      (a, b) => a.params - b.params || b.bound.entry.path.length - a.bound.entry.path.length,
    );
  const bySize = new Map<number, Pattern[]>();

  for (const pattern of patterns) {
    const size = pattern.names.length;
    const same = bySize.get(size);

    if (same) {
      same.push(pattern);
    } else {
      bySize.set(size, [pattern]);
    }
  }

  return {
    find(request) {
      const url = new URL(request.url);
      const path = withoutPrefix(url.pathname, cut);
      // Outside the prefix there are no segments, and no route has none.
      const segments = path === undefined ? [] : path.split('/');
      const head = request.method === 'HEAD';
      const method = head ? 'GET' : request.method;
      const allowed = new Set<string>();

      for (const pattern of bySize.get(segments.length) ?? []) {
        const params = match(pattern, segments);

        if (!params) {
          continue;
        }

        if (pattern.bound.entry.method !== method) {
          allowed.add(pattern.bound.entry.method);
          continue;
        }

        return { kind: 'operation', bound: pattern.bound, params, url, head };
      }

      if (allowed.size === 0) {
        return { kind: 'none' };
      }

      if (allowed.has('GET')) {
        allowed.add('HEAD');
      }

      return { kind: 'methods', allowed: [...allowed] };
    },
  };
}

/** The operation a request found, run through its module's context and handler; a HEAD without the body. */
export async function runFound(
  found: Extract<Found, { kind: 'operation' }>,
  request: Request,
  headers: Headers,
): Promise<Response> {
  const { bound, params, url, head } = found;
  const answered = await run(
    bound.options,
    bound.entry,
    bound.handle,
    params,
    request,
    url,
    headers,
  );

  if (!head) {
    return answered;
  }

  await answered.body?.cancel();

  return new Response(null, { status: answered.status, headers: answered.headers });
}

/** A request no operation takes: 405 and what the address allows, or 404, as the app answers them. */
export async function noOperation(
  options: ServerOptions<unknown>,
  found: Exclude<Found, { kind: 'operation' }>,
  request: Request,
  headers: Headers,
): Promise<Response> {
  const status = found.kind === 'methods' ? 405 : 404;

  if (found.kind === 'methods') {
    headers.set('allow', found.allowed.join(', '));
  }

  return problemResponse(
    options,
    request,
    undefined,
    status,
    await statusProblem(options, status, request),
    headers,
  );
}

/** The path under the prefix, a whole segment of it: `/api` serves `/api/flows`, not `/apix/flows`. */
function withoutPrefix(pathname: string, prefix: string): string | undefined {
  if (pathname === prefix) {
    return '/';
  }

  return pathname.startsWith(`${prefix}/`) ? pathname.slice(prefix.length) : undefined;
}

async function run<Ctx>(
  options: Settings<Ctx>,
  entry: Entry,
  handle: Route['handle'],
  rawParams: Record<string, string>,
  request: Request,
  url: URL,
  headers: Headers,
): Promise<Response> {
  const operation = () => handled(options, entry, handle, rawParams, request, url, headers);
  // The macros its meta asks for, in the order they are given, the first outermost.
  const chain = Object.entries(options.macros ?? {}).reduceRight<() => Promise<Response>>(
    (next, [key, macro]) => {
      const value = entry.meta[key];

      return macro === undefined || value === undefined
        ? next
        : () => macro(value, { request, entry, headers, next });
    },
    operation,
  );

  try {
    return await chain();
  } catch (error) {
    rateHeaders(request, headers);

    return refuse(options, entry, error, request, headers);
  }
}

/** The context, the request's parts, the handler, its duties and its answer; a refusal's problem. */
async function handled<Ctx>(
  options: Settings<Ctx>,
  entry: Entry,
  handle: Route['handle'],
  rawParams: Record<string, string>,
  request: Request,
  url: URL,
  headers: Headers,
): Promise<Response> {
  try {
    const ctx = await options.context(request, entry);
    const { parts, upload } = await checkRequest(entry, rawParams, url, request, options.limits);
    const reply = await withUpload(upload, () =>
      handle({
        ...ctx,
        ...parts,
        request,
        responseHeaders: headers,
        response: (status: number, body?: unknown) => ({ status, body }),
        fail: (status: number, code: string, more?: object) => {
          throw new Refusal({ ...more, status, code });
        },
      } as never),
    );

    const owed = undone(request);

    if (owed.length > 0) {
      throw new Error(`The handler of ${entry.address} didn't do its duty: ${owed.join(', ')}`);
    }

    rateHeaders(request, headers);

    return await answer(options, entry, reply, headers, request);
  } catch (error) {
    rateHeaders(request, headers);

    return refuse(options, entry, error, request, headers);
  }
}

/**
 * The handler's answer, over an upload read as it comes: once the body broke (a limit, a part
 * that is no form's), the answer is that, whatever the handler made of it. The rest of the body
 * is left unread.
 */
async function withUpload<T>(upload: Upload | undefined, handle: () => T | Promise<T>): Promise<T> {
  if (!upload) {
    return handle();
  }

  try {
    const reply = await handle();

    if (upload.failure() !== undefined) {
      throw upload.failure();
    }

    return reply;
  } catch (error) {
    throw upload.failure() ?? error;
  } finally {
    await upload.close();
  }
}

/*
 * The request by its operation's schemas: a param that doesn't fit is a 404, a body over its
 * limit a 413, anything else a 400.
 */

async function checkRequest(
  entry: Entry,
  rawParams: Record<string, string>,
  url: URL,
  request: Request,
  limits: ServerOptions<unknown>['limits'],
): Promise<{ parts: RequestOf<Operation>; upload?: Upload }> {
  let params: unknown = rawParams;

  if (entry.params) {
    const checked = await check(entry.params, rawParams);

    if (!checked.ok) {
      throw new ServerRefusal(404);
    }

    params = checked.value;
  }

  const query = entry.query
    ? await checkPart(entry.query, queryObject(url.searchParams))
    : undefined;
  const headers = entry.headers
    ? await checkPart(entry.headers, Object.fromEntries(request.headers))
    : undefined;
  let body: unknown;
  let upload: Upload | undefined;

  if (isSchema(entry.body)) {
    body = await checkPart(entry.body, await readJson(request, limits?.json ?? MiB));
  } else if (entry.body && 'stream' in entry.body) {
    upload = await openUpload(request, entry.body, limits?.form ?? 10 * MiB, readBytes);
    body = upload.parts;
  } else if (entry.body) {
    // `formData()`: an upload, multipart or urlencoded, read whole once it is within its limit.
    const bytes = await readBytes(request, limits?.form ?? 10 * MiB);
    const type = request.headers.get('content-type') ?? '';

    body = await new Response(bytes, { headers: { 'content-type': type } }).formData().catch(() => {
      throw new Refusal({ status: 400 });
    });
  }

  return {
    parts: { params, query, headers, body } as RequestOf<Operation>,
    ...(upload && { upload }),
  };
}

async function checkPart(schema: Schema, value: unknown): Promise<unknown> {
  const checked = await check(schema, value);

  if (!checked.ok) {
    throw new InvalidRequest(checked.issues);
  }

  return checked.value;
}

/**
 * The body's bytes, counted as they come: a 413 as soon as they pass the limit, so a body that
 * says it is small and isn't (or says nothing) is cut there too.
 */
async function readBytes(request: Request, limit: number): Promise<Uint8Array<ArrayBuffer>> {
  const declared = Number(request.headers.get('content-length'));

  if (declared > limit) {
    throw new ServerRefusal(413);
  }

  const chunks: Uint8Array[] = [];
  let size = 0;

  if (request.body) {
    const reader = request.body.getReader();

    for (;;) {
      const { done, value } = await reader.read();

      if (done) {
        break;
      }

      size += value.byteLength;

      if (size > limit) {
        await reader.cancel();

        throw new ServerRefusal(413);
      }

      chunks.push(value);
    }
  }

  const bytes = new Uint8Array(size);
  let offset = 0;

  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return bytes;
}

async function readJson(request: Request, limit: number): Promise<unknown> {
  const text = new TextDecoder().decode(await readBytes(request, limit));

  if (text === '') {
    return undefined;
  }

  try {
    return JSON.parse(text) as unknown;
  } catch {
    const issue: Issue = { message: 'The body is not JSON', path: [] };

    throw new InvalidRequest([issue]);
  }
}

/** The query as a schema reads it: a key given once is a string, given again a list of strings. */
function queryObject(query: URLSearchParams): Record<string, string | string[]> {
  const values: Record<string, string | string[]> = {};

  for (const name of new Set(query.keys())) {
    const all = query.getAll(name);

    values[name] = all.length === 1 ? (all[0] as string) : all;
  }

  return values;
}

/** A route's path split once: a param's name where one stands, `undefined` for an exact segment. */
interface Pattern {
  readonly bound: Bound;
  readonly segments: readonly string[];
  readonly names: readonly (string | undefined)[];
  readonly params: number;
}

function patternOf(bound: Bound): Pattern {
  const segments = bound.entry.path.split('/');
  const names = segments.map((segment) => (segment.startsWith(':') ? segment.slice(1) : undefined));

  return {
    bound,
    segments,
    names,
    params: names.filter((name) => name !== undefined).length,
  };
}

/** The params of a path, split, its route matches; `undefined` when it doesn't. */
function match(
  { segments, names }: Pattern,
  given: readonly string[],
): Record<string, string> | undefined {
  // The exact segments first: they tell most routes apart before a param is decoded.
  for (const [i, name] of names.entries()) {
    if (name === undefined && segments[i] !== given[i]) {
      return undefined;
    }
  }

  const params: Record<string, string> = {};

  for (const [i, name] of names.entries()) {
    const value = given[i] as string;

    if (name === undefined) {
      continue;
    }

    if (value === '') {
      return undefined;
    }

    try {
      params[name] = decodeURIComponent(value);
    } catch {
      return undefined;
    }
  }

  return params;
}
