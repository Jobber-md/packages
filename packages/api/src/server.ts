import { bodyKind, codesOf } from './contract.js';
import type {
  Api,
  Contract,
  Entry,
  ErrorBody,
  EventStream,
  HttpMethod,
  Operation,
} from './contract.js';
import { check, isSchema } from './schema.js';
import type { Issue, Schema } from './schema.js';
import type {
  AnyApi,
  BodyIn,
  CodesAt,
  ErrorStatus,
  OperationAt,
  RequestOf,
  SuccessStatus,
} from './types.js';

/*
 * The server's side of an API, `@jobber-space/api/server`, after Zodios's context: the app says
 * once what every request gets (its context) and what runs before and after each handler; the
 * routes are written a resource at a time, by method and full path, against its contract. It
 * answers the web's `Request` with a `Response`: a framework, or `node:http`, adapts to it.
 *
 *   const app = defineContext({ context: (request) => ({ access: … }), guard, translate });
 *
 *   export const flowRoutes = app
 *     .routes(flows)
 *     .post('/flows/:flow/publish', async ({ params, body, access, fail, response }) => {
 *       if (!access.can('flows.publish')) return fail(403, 'flows.publish.forbidden');
 *       return response(200, await publish(params.flow, body));
 *     });
 *
 *   const server = app.api(api, [flowRoutes, peopleRoutes]);
 *   const answer = await server.fetch(request);
 *
 * Every request is checked by its operation's schemas before the handler, and every answer by
 * its status's schema after: what the schema doesn't name never leaves. A refusal carries its
 * code and its text in the caller's language, `ErrorBody`.
 */

export type { Entry, ErrorBody } from './contract.js';
export type { Issue } from './schema.js';
export type { RequestOf } from './types.js';

declare const answered: unique symbol;

/** What a handler answers: made only by its `response`, so only with a status its operation has. */
export interface Reply<S extends number = number> {
  readonly status: S;
  readonly body: unknown;
  readonly [answered]: true;
}

/** A refusal anywhere in the work: its status, its code, and what its text and body take. */
export interface RefusalInit {
  readonly status: number;
  /** The code, and the key of its text; none: the status's only code of the operation. */
  readonly code?: string;
  /** Values for the text: `{ limit }` in "All {limit} attempts are used". */
  readonly values?: Readonly<Record<string, unknown>>;
  readonly fields?: Readonly<Record<string, readonly string[]>>;
  readonly details?: readonly Readonly<Record<string, unknown>>[];
}

/** What `fail` throws; an app's own errors become one through `refusalOf`. */
export class Refusal extends Error {
  readonly init: RefusalInit;

  constructor(init: RefusalInit) {
    super(init.code ?? `Refused with ${String(init.status)}`);
    this.name = 'Refusal';
    this.init = init;
  }
}

type Respond<O extends Operation> = <const S extends SuccessStatus<O['response']>>(
  status: S,
  ...body: O['response'][S] extends null ? [] : [body: BodyIn<O['response'][S]>]
) => Reply<S>;

type Fail<O extends Operation> = <const S extends ErrorStatus<O['response']>>(
  status: S,
  code: CodesAt<O['response'], S>,
  more?: Omit<RefusalInit, 'status' | 'code'>,
) => never;

/** What a handler gets: the app's context, the request checked by its schemas, and its answers. */
export type HandlerInput<O extends Operation, Ctx> = Ctx &
  RequestOf<O> & {
    readonly request: Request;
    /** The answer's headers: a cookie, a cache rule, a file's name. */
    readonly responseHeaders: Headers;
    /** A success the operation declares, with its body. */
    readonly response: Respond<O>;
    /** An error the operation declares, by its status and code: thrown, so `return fail(…)`. */
    readonly fail: Fail<O>;
  };

export type Handler<O extends Operation, Ctx> = (
  input: HandlerInput<O, Ctx>,
) => Reply<SuccessStatus<O['response']>> | Promise<Reply<SuccessStatus<O['response']>>>;

interface Route {
  readonly operation: Operation;
  readonly handle: (input: never) => Reply | Promise<Reply>;
}

type Method<C extends Contract, Ctx, M extends HttpMethod> = <
  const P extends Extract<C[number], { readonly method: M }>['path'],
>(
  path: P,
  handle: NoInfer<Handler<OperationAt<C[number], M, P>, Ctx>>,
) => Routes<C, Ctx>;

/** A resource's routes: each operation of its contract, by its method and full path. */
export class Routes<C extends Contract, Ctx> {
  readonly contract: C;
  readonly list: Route[] = [];

  readonly get: Method<C, Ctx, 'GET'> = (path, handle) => this.add('GET', path, handle);
  readonly post: Method<C, Ctx, 'POST'> = (path, handle) => this.add('POST', path, handle);
  readonly put: Method<C, Ctx, 'PUT'> = (path, handle) => this.add('PUT', path, handle);
  readonly patch: Method<C, Ctx, 'PATCH'> = (path, handle) => this.add('PATCH', path, handle);
  readonly delete: Method<C, Ctx, 'DELETE'> = (path, handle) => this.add('DELETE', path, handle);

  constructor(contract: C) {
    this.contract = contract;
  }

  private add(method: HttpMethod, path: string, handle: Route['handle']): this {
    const operation = this.contract.find((one) => one.method === method && one.path === path);

    if (!operation) {
      throw new TypeError(`${method} ${path} isn't in the contract`);
    }

    this.list.push({ operation, handle });

    return this;
  }
}

/** What the server tells the app's log. */
export type Report =
  /** A refusal its operation doesn't declare: answered with the status's text. */
  | { readonly kind: 'undeclared'; readonly entry: Entry; readonly refusal: RefusalInit }
  /** An answer the contract doesn't allow: a status it lacks, or a body its schema refused. */
  | {
      readonly kind: 'invalid-answer';
      readonly entry: Entry;
      readonly status: number;
      readonly issues: readonly Issue[];
    }
  /** An error that isn't a refusal: a bug, answered 500. */
  | { readonly kind: 'error'; readonly entry: Entry | undefined; readonly error: unknown };

export interface ContextOptions<Ctx> {
  /**
   * Runs first, in order, before the context: the origin, the host, a feature that is off. A
   * step refuses by throwing; it may set the answer's headers (a request's id).
   */
  readonly steps?: readonly ((
    request: Request,
    entry: Entry,
    headers: Headers,
  ) => void | Promise<void>)[];
  /** What every handler gets beside its request: built once per request. */
  readonly context: (request: Request, entry: Entry) => Ctx | Promise<Ctx>;
  /**
   * Before the handler, once the context is built: an operation that needs a session refuses
   * without one (`entry.session`).
   */
  readonly guard?: (ctx: Ctx, entry: Entry) => void | Promise<void>;
  /**
   * After the handler, before the answer: what the handler owed (that it checked access). What
   * it throws replaces the answer.
   */
  readonly after?: (ctx: Ctx, entry: Entry) => void | Promise<void>;
  /** An app's own error as a refusal; `null`: a bug, answered 500. A `Refusal` needs none. */
  readonly refusalOf?: (error: unknown) => RefusalInit | null;
  /** The text of a key in the request's language: an error's code, an issue's message. */
  readonly translate: (
    key: string,
    request: Request,
    values?: Readonly<Record<string, unknown>>,
  ) => string | Promise<string>;
  /** The code of a status its operation doesn't name: a 404 of an address that isn't there, a 500. */
  readonly statusCode?: (status: number) => string;
  /** What the log should know: a refusal not declared, an answer not allowed, a bug. */
  readonly report?: (report: Report) => void;
  /** A path the API is served under, cut before matching: `/api`. */
  readonly prefix?: string;
  /** How often an open stream of events sends a comment, so no proxy closes it. Defaults to 25 s. */
  readonly keepAliveMs?: number;
}

/** The API answering requests. */
export interface Server {
  /** Answers a request: the web's `fetch` shape. */
  fetch(request: Request): Promise<Response>;
  /** Every operation with its route, by address. */
  readonly entries: readonly Entry[];
}

export interface Context<Ctx> {
  /** A resource's routes, against its contract. */
  routes<const C extends Contract>(contract: C): Routes<C, Ctx>;
  /**
   * The API: every operation of `api` with exactly one route. An operation without one, a route
   * of an operation outside `api`, or two for one, throw here, as the API starts.
   */
  api(api: AnyApi, routes: readonly Routes<Contract, Ctx>[]): Server;
}

/** The app's context, once, and the routes and the server made with it. */
export function defineContext<Ctx>(options: ContextOptions<Ctx>): Context<Ctx> {
  return {
    routes: (contract) => new Routes(contract),
    api: (api, routes) => createServer(options, api, routes),
  };
}

function createServer<Ctx>(
  options: ContextOptions<Ctx>,
  api: Api,
  routes: readonly Routes<Contract, Ctx>[],
): Server {
  const handlers = new Map<Entry, Route['handle']>();
  const problems: string[] = [];
  const byOperation = new Map(
    Object.values(api.operations).map((entry) => [entry.operation, entry]),
  );

  for (const route of routes.flatMap((one) => one.list)) {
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
  const entries = [...handlers.keys()].toSorted(
    (a, b) => paramCount(a.path) - paramCount(b.path) || b.path.length - a.path.length,
  );
  const prefix = (options.prefix ?? '').replace(/\/+$/, '');

  return {
    entries,
    async fetch(request) {
      const url = new URL(request.url);
      const path = url.pathname.startsWith(prefix)
        ? url.pathname.slice(prefix.length) || '/'
        : undefined;

      for (const entry of path === undefined ? [] : entries) {
        const params = match(entry, request.method, path!);

        if (params) {
          return run(options, entry, handlers.get(entry)!, params, request, url);
        }
      }

      return errorResponse(404, await statusBody(options, 404, request), new Headers());
    },
  };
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
    for (const step of options.steps ?? []) {
      await step(request, entry, headers);
    }

    const ctx = await options.context(request, entry);

    await options.guard?.(ctx, entry);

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

/** The request by its operation's schemas: a param that doesn't fit is a 404, anything else a 400. */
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
      throw new Refusal({ status: 404 });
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

  if (entry.body && bodyKind(entry.body) === 'form') {
    body = await request.formData().catch(() => {
      throw new Refusal({ status: 400 });
    });
  } else if (entry.body) {
    body = await checkPart(entry.body as Schema, await readJson(request));
  }

  return { params, query, headers, body } as RequestOf<Operation>;
}

async function checkPart(schema: Schema, value: unknown): Promise<unknown> {
  const checked = await check(schema, value);

  if (!checked.ok) {
    throw new Invalid(checked.issues);
  }

  return checked.value;
}

/** A part of the request its schema refused: a 400 with the fields' texts. */
class Invalid extends Error {
  readonly issues: readonly Issue[];

  constructor(issues: readonly Issue[]) {
    super('The request is not what the contract says');
    this.issues = issues;
  }
}

async function readJson(request: Request): Promise<unknown> {
  const text = await request.text();

  if (text === '') {
    return undefined;
  }

  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new Invalid([{ message: 'The body is not JSON', path: [] }]);
  }
}

/** The handler's answer, checked: its status declared, its body passing the status's schema. */
async function answer<Ctx>(
  options: ContextOptions<Ctx>,
  entry: Entry,
  reply: Reply,
  headers: Headers,
  request: Request,
): Promise<Response> {
  const declared = entry.response[reply.status];
  const kind = bodyKind(declared);
  const notAllowed = (issues: readonly Issue[]) => {
    options.report?.({ kind: 'invalid-answer', entry, status: reply.status, issues });

    return refuse(options, entry, new Error('invalid answer'), request, headers, true);
  };

  if (declared === undefined || codesOf(declared).length > 0) {
    return notAllowed([
      { message: `${String(reply.status)} isn't a success of the operation`, path: [] },
    ]);
  }

  if (kind === null) {
    return new Response(null, { status: reply.status, headers });
  }

  if (kind === 'bytes') {
    if (!headers.has('content-type')) {
      headers.set('content-type', 'application/octet-stream');
    }

    return new Response(reply.body as BodyInit, { status: reply.status, headers });
  }

  if (kind === 'stream') {
    return eventStream(options, entry, declared as EventStream, reply, headers);
  }

  let body = reply.body;

  if (isSchema(declared)) {
    const checked = await check(declared, reply.body);

    if (!checked.ok) {
      return notAllowed(checked.issues);
    }

    body = checked.value;
  }

  headers.set('content-type', 'application/json');

  return new Response(JSON.stringify(body), { status: reply.status, headers });
}

/** An `AsyncIterable` of events as `text/event-stream`, each event's data checked by its schema. */
function eventStream<Ctx>(
  options: ContextOptions<Ctx>,
  entry: Entry,
  declared: EventStream,
  reply: Reply,
  headers: Headers,
): Response {
  const events = reply.body as AsyncIterable<{ event: string; data: unknown }>;
  const encoder = new TextEncoder();
  let keepAlive: ReturnType<typeof setInterval> | undefined;
  let iterator: AsyncIterator<{ event: string; data: unknown }> | undefined;

  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      keepAlive = setInterval(
        () => controller.enqueue(encoder.encode(': keep-alive\n\n')),
        options.keepAliveMs ?? 25_000,
      );
    },
    async pull(controller) {
      iterator ??= events[Symbol.asyncIterator]();

      try {
        const next = await iterator.next();

        if (next.done) {
          clearInterval(keepAlive);
          controller.close();
          return;
        }

        const schema = declared.events[next.value.event];
        let data = next.value.data;

        if (schema === undefined) {
          options.report?.({
            kind: 'invalid-answer',
            entry,
            status: reply.status,
            issues: [
              { message: `The event "${next.value.event}" isn't in the contract`, path: [] },
            ],
          });
          return;
        }

        if (isSchema(schema)) {
          const checked = await check(schema, data);

          if (!checked.ok) {
            options.report?.({
              kind: 'invalid-answer',
              entry,
              status: reply.status,
              issues: checked.issues,
            });
            return;
          }

          data = checked.value;
        }

        controller.enqueue(
          encoder.encode(`event: ${next.value.event}\ndata: ${JSON.stringify(data)}\n\n`),
        );
      } catch (error) {
        clearInterval(keepAlive);
        options.report?.({ kind: 'error', entry, error });
        controller.error(error);
      }
    },
    async cancel() {
      clearInterval(keepAlive);
      await iterator?.return?.();
    },
  });

  headers.set('content-type', 'text/event-stream');
  headers.set('cache-control', 'no-store');

  return new Response(body, { status: reply.status, headers });
}

/**
 * A thrown error as the answer: a refusal with its code's text when its operation declares it,
 * with its status's text when it doesn't (and a report), and anything else a 500.
 */
async function refuse<Ctx>(
  options: ContextOptions<Ctx>,
  entry: Entry,
  error: unknown,
  request: Request,
  headers: Headers,
  reported = false,
): Promise<Response> {
  if (error instanceof Invalid) {
    return errorResponse(400, await invalidBody(options, entry, error.issues, request), headers);
  }

  const refusal = error instanceof Refusal ? error.init : (options.refusalOf?.(error) ?? null);

  if (!refusal) {
    if (!reported) {
      options.report?.({ kind: 'error', entry, error });
    }

    return errorResponse(500, await statusBody(options, 500, request), headers);
  }

  const codes = codesOf(entry.response[refusal.status]);
  const code =
    refusal.code === undefined
      ? codes.length === 1
        ? codes[0]
        : undefined
      : codes.includes(refusal.code)
        ? refusal.code
        : undefined;

  // A param that doesn't fit is an address that isn't there, not a bug.
  if (code === undefined && !(refusal.status === 404 && refusal.code === undefined)) {
    options.report?.({ kind: 'undeclared', entry, refusal });
  }

  const body =
    code === undefined
      ? await statusBody(options, refusal.status, request, refusal.values)
      : { code, text: await options.translate(code, request, refusal.values) };

  return errorResponse(
    refusal.status,
    {
      ...body,
      // An undeclared refusal keeps its own code, so the log and the client agree on what it was.
      ...(code === undefined && refusal.code !== undefined && { code: refusal.code }),
      ...(refusal.fields && { fields: refusal.fields }),
      ...(refusal.details && { details: refusal.details }),
    },
    headers,
  );
}

/** A 400: the status's code, the first field's text as the text, every field's texts by path. */
async function invalidBody<Ctx>(
  options: ContextOptions<Ctx>,
  entry: Entry,
  issues: readonly Issue[],
  request: Request,
): Promise<ErrorBody> {
  const fields: Record<string, string[]> = {};

  for (const issue of issues) {
    const text = await options.translate(issue.message, request, issue);

    (fields[issue.path.join('.')] ??= []).push(text);
  }

  const codes = codesOf(entry.response[400]);
  const code = codes[0] ?? options.statusCode?.(400) ?? 'invalid';
  const first = Object.values(fields)[0]?.[0];

  return {
    code,
    text: first ?? (await options.translate(code, request)),
    fields,
    details: issues,
  };
}

async function statusBody<Ctx>(
  options: ContextOptions<Ctx>,
  status: number,
  request: Request,
  values?: Readonly<Record<string, unknown>>,
): Promise<ErrorBody> {
  const code = options.statusCode?.(status) ?? `http-${String(status)}`;

  return { code, text: await options.translate(code, request, values) };
}

function errorResponse(status: number, body: ErrorBody, headers: Headers): Response {
  headers.set('content-type', 'application/json');

  return new Response(JSON.stringify(body), { status, headers });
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

function paramCount(path: string): number {
  return path.split('/').filter((segment) => segment.startsWith(':')).length;
}

function match(entry: Entry, method: string, path: string): Record<string, string> | undefined {
  if (entry.method !== method) {
    return undefined;
  }

  const want = entry.path.split('/');
  const got = path.split('/');

  if (want.length !== got.length) {
    return undefined;
  }

  const params: Record<string, string> = {};

  for (const [i, segment] of want.entries()) {
    const given = got[i] as string;

    if (segment.startsWith(':')) {
      if (given === '') {
        return undefined;
      }

      try {
        params[segment.slice(1)] = decodeURIComponent(given);
      } catch {
        return undefined;
      }
    } else if (segment !== given) {
      return undefined;
    }
  }

  return params;
}
