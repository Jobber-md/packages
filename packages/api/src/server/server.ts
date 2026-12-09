import type { Api, Contract, Entry, Operation } from '../contract/contract.js';
import { check, isSchema } from '../contract/schema.js';
import type { Issue, Schema } from '../contract/schema.js';
import { Refusal, routesOf } from './context.js';
import type { ContextOptions, RequestOf, Route, Routes, Server } from './context.js';
import {
  answer,
  InvalidRequest,
  NoSuchAddress,
  problemResponse,
  refuse,
  statusProblem,
} from './response.js';

/* The API answering requests: its routes matched, each request checked and run through the context and its handler. */

export function createServer<Ctx>(
  options: ContextOptions<Ctx>,
  api: Api,
  routes: readonly Routes<Contract, Ctx>[],
): Server {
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

  return {
    entries: patterns.map((pattern) => pattern.entry),
    async fetch(request) {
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

        const answered = await run(options, entry, pattern.handle, params, request, url);

        if (!head) {
          return answered;
        }

        await answered.body?.cancel();

        return new Response(null, { status: answered.status, headers: answered.headers });
      }

      // The address is there, by other methods: 405, and what it allows.
      const status = allowed.size > 0 ? 405 : 404;
      const headers = new Headers();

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
}

/** The path under the prefix, a whole segment of it: `/api` serves `/api/flows`, not `/apix/flows`. */
function withoutPrefix(pathname: string, prefix: string): string | undefined {
  if (pathname === prefix) {
    return '/';
  }

  return pathname.startsWith(`${prefix}/`) ? pathname.slice(prefix.length) : undefined;
}

async function run<Ctx>(
  options: ContextOptions<Ctx>,
  entry: Entry,
  handle: Route['handle'],
  rawParams: Record<string, string>,
  request: Request,
  url: URL,
): Promise<Response> {
  const headers = new Headers();

  try {
    const ctx = await options.context(request, entry, headers);
    const parts = await checkRequest(entry, rawParams, url, request);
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

    await options.after?.(ctx, entry);

    return await answer(options, entry, reply, headers, request);
  } catch (error) {
    return refuse(options, entry, error, request, headers);
  }
}

/* The request by its operation's schemas: a param that doesn't fit is a 404, anything else a 400. */

async function checkRequest(
  entry: Entry,
  rawParams: Record<string, string>,
  url: URL,
  request: Request,
): Promise<RequestOf<Operation>> {
  let params: unknown = rawParams;

  if (entry.params) {
    const checked = await check(entry.params, rawParams);

    if (!checked.ok) {
      throw new NoSuchAddress();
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
    body = await checkPart(entry.body, await readJson(request));
  } else if (entry.body) {
    // `formData()`: an upload, multipart or urlencoded.
    body = await request.formData().catch(() => {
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

async function readJson(request: Request): Promise<unknown> {
  const text = await request.text();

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
