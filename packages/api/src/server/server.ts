import type { Api, Contract, Entry, Operation } from '../contract/contract.js';
import { check, isSchema } from '../contract/schema.js';
import type { Issue, Schema } from '../contract/schema.js';
import { Refusal, routesOf } from './context.js';
import type {
  Connection,
  ContextOptions,
  Exchange,
  RequestOf,
  Route,
  Routes,
  Server,
} from './context.js';
import { undone } from './helpers.js';
import {
  answer,
  InvalidRequest,
  problemResponse,
  refuse,
  ServerRefusal,
  statusProblem,
} from './response.js';
import type { Settings } from './response.js';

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

/** Whether a server has a route at a path, by any method: what an app hands a request to it by. */
const paths = new WeakMap<Server, (pathname: string) => boolean>();

/** Whether the server has a route at the path (prefix and all), by any method. */
export function servesPath(server: Server, pathname: string): boolean {
  return paths.get(server)?.(pathname) ?? false;
}

/* The API answering requests: its routes matched, each request checked and run through the context and its handler. */

export function createServer<Ctx>(
  contextOptions: ContextOptions<Ctx>,
  api: Api,
  routes: readonly Routes<Contract, Ctx>[],
): Server {
  const options: Settings<Ctx> = { ...contextOptions, statusCodes: api.statusCodes };
  const idHeader = options.requestIdHeader ?? 'x-request-id';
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

  // Exact segments before params: `/flows/drafts` before `/flows/:flow`.
  const patterns = [...handlers]
    .map(([entry, handle]) => patternOf(entry, handle))
    .toSorted((a, b) => a.params - b.params || b.entry.path.length - a.entry.path.length);

  // A path is matched only against the routes of as many segments, each split once, here.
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

  const prefix = (options.prefix ?? '').replace(/\/+$/, '');

  const server: Server = {
    entries: patterns.map((pattern) => pattern.entry),
    async refuse(error, request, connection) {
      const headers = new Headers();

      exchange(request, connection, idHeader, headers);

      return refuse(options, undefined, error, request, headers);
    },
    async fetch(request, connection) {
      const headers = new Headers();

      exchange(request, connection, idHeader, headers);

      const url = new URL(request.url);
      const path = withoutPrefix(url.pathname, prefix);
      // Outside the prefix there are no segments, and no route has none.
      const segments = path === undefined ? [] : path.split('/');
      // A HEAD is its GET without the body.
      const head = request.method === 'HEAD';
      const method = head ? 'GET' : request.method;
      const allowed = new Set<string>();

      for (const pattern of bySize.get(segments.length) ?? []) {
        const params = match(pattern, segments);

        if (!params) {
          continue;
        }

        const { entry } = pattern;

        if (entry.method !== method) {
          allowed.add(entry.method);
          continue;
        }

        const answered = await run(options, entry, pattern.handle, params, request, url, headers);

        if (!head) {
          return answered;
        }

        await answered.body?.cancel();

        return new Response(null, { status: answered.status, headers: answered.headers });
      }

      // The address is there, by other methods: 405, and what it allows.
      const status = allowed.size > 0 ? 405 : 404;

      if (allowed.has('GET')) {
        allowed.add('HEAD');
      }

      if (allowed.size > 0) {
        headers.set('allow', [...allowed].join(', '));
      }

      return problemResponse(
        options,
        request,
        undefined,
        status,
        await statusProblem(options, status, request),
        headers,
      );
    },
  };

  paths.set(server, (pathname) => {
    const path = withoutPrefix(pathname, prefix);
    const segments = path === undefined ? [] : path.split('/');

    return (bySize.get(segments.length) ?? []).some((pattern) => match(pattern, segments));
  });

  return server;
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
  try {
    const ctx = await options.context(request, entry, headers);
    const parts = await checkRequest(entry, rawParams, url, request, options.limits);
    const reply = await handle({
      ...ctx,
      ...parts,
      request,
      responseHeaders: headers,
      response: (status: number, body?: unknown) => ({ status, body }),
      fail: (status: number, code: string, more?: object) => {
        throw new Refusal({ ...more, status, code });
      },
    } as never);

    const owed = undone(request);

    if (owed.length > 0) {
      throw new Error(`The handler of ${entry.address} didn't do its duty: ${owed.join(', ')}`);
    }

    await options.after?.(ctx, entry);

    return await answer(options, entry, reply, headers, request);
  } catch (error) {
    return refuse(options, entry, error, request, headers);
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
  limits: ContextOptions<unknown>['limits'],
): Promise<RequestOf<Operation>> {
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

  if (isSchema(entry.body)) {
    body = await checkPart(entry.body, await readJson(request, limits?.json ?? MiB));
  } else if (entry.body) {
    // `formData()`: an upload, multipart or urlencoded, read whole once it is within its limit.
    const bytes = await readBytes(request, limits?.form ?? 10 * MiB);
    const type = request.headers.get('content-type') ?? '';

    body = await new Response(bytes, { headers: { 'content-type': type } }).formData().catch(() => {
      throw new Refusal({ status: 400 });
    });
  }

  return { params, query, headers, body } as RequestOf<Operation>;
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
  readonly entry: Entry;
  readonly handle: Route['handle'];
  readonly segments: readonly string[];
  readonly names: readonly (string | undefined)[];
  readonly params: number;
}

function patternOf(entry: Entry, handle: Route['handle']): Pattern {
  const segments = entry.path.split('/');
  const names = segments.map((segment) => (segment.startsWith(':') ? segment.slice(1) : undefined));

  return {
    entry,
    handle,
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
