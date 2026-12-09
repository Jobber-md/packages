import type { Contract, Entry, Meta, Problem } from '../contract/contract.js';
import type { Issue } from '../contract/schema.js';
import type { AnyApi, MetaOf } from '../contract/types.js';
import type { Macros } from './macros.js';
import { bind } from './router.js';
import type { Bound } from './router.js';
import { Routes } from './routes.js';

/*
 * What the app says once over its API (its context, its macros, its texts), and `defineContext`,
 * which makes the context its routes are written with (`routes.ts`).
 */

/* A refusal thrown anywhere in the work. */

/** A refusal anywhere in the work: its status, its code, and what its text and body take. */
export interface RefusalInit {
  readonly status: number;
  /** The code, and the key of its text; none: the status's only code of the operation, a common one too. */
  readonly code?: string;
  /** Values for the text: `{ limit }` in "All {limit} attempts are used". */
  readonly values?: Readonly<Record<string, unknown>>;
  readonly fields?: Readonly<Record<string, readonly string[]>>;
  readonly details?: readonly Readonly<Record<string, unknown>>[];
  /** The answer's headers: a `Retry-After` of a 429. */
  readonly headers?: HeadersInit;
}

/** What `fail` throws, and what the context throws to refuse; an app's own errors become one through `refusalOf`. */
export class Refusal extends Error {
  readonly init: RefusalInit;

  constructor(init: RefusalInit) {
    super(init.code ?? `Refused with ${String(init.status)}`);
    this.name = 'Refusal';
    this.init = init;
  }
}

/* The context. */

/** What the server tells the app's log. */
export type Report =
  /** A refusal its operation doesn't declare: answered with its status's problem. */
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

/** The context's options; `M` is what the API's `meta` schema makes of an operation's `meta`. */
export interface ContextOptions<Ctx, M = Meta> {
  /**
   * What every handler gets beside its request, built once per request, and the place to refuse
   * it before the handler: a feature that is off, who may call the operation by what the app
   * says of it in `entry.meta`. It refuses by throwing a `Refusal`, whose `headers` go with the
   * answer (a `WWW-Authenticate`).
   */
  readonly context: (request: Request, entry: Entry<M>) => Ctx | Promise<Ctx>;
  /**
   * What an operation's `meta` asks of it, by key, around its context and handler:
   * `{ timeoutMs: timeout(), cache: cacheControl() }`. The app's where the context gives none
   * under a key; the context's wins.
   */
  readonly macros?: Macros<M>;
  /**
   * An app's own error as a refusal; `null`: a bug, answered 500. A `Refusal`, or an error that
   * extends it, needs none. `entry` is the operation's, none for an error before one was found
   * (a body too large for the adapter).
   */
  readonly refusalOf?: (
    error: unknown,
    request: Request,
    entry: Entry<M> | undefined,
  ) => RefusalInit | null;
  /**
   * The text of a key in the request's language: an error's code, an issue's message. Without
   * it the key is its own text.
   */
  readonly translate?: (
    key: string,
    request: Request,
    values?: Readonly<Record<string, unknown>>,
  ) => string | Promise<string>;
  /**
   * Every problem (RFC 9457) before it is sent: a `type` that links to a page about its code, a
   * `title` in the request's language, an `instance`, members of the app's own (a trace id).
   * Without it a problem is `about:blank`, titled by its status ("Conflict"). `headers` are the
   * answer's: a `Content-Language`, a `Vary`.
   */
  readonly problem?: (
    problem: Problem,
    request: Request,
    entry: Entry<M> | undefined,
    headers: Headers,
  ) => Problem | Promise<Problem>;
  /**
   * How many bytes a body may have, counted as it is read: a JSON body (1 MiB by default), an
   * upload of `formData()` (10 MiB by default). A larger one is a 413, before its handler. Of an
   * upload read as it comes, `form` counts all but its files: what is held in memory.
   */
  readonly limits?: Limits;
  /**
   * What an operation's JSON body schema gets when a request sends none (or only spaces):
   * `undefined` by default; `{}` for an API whose callers leave out a body of optional fields.
   */
  readonly emptyBody?: unknown;
  /** How often an open stream of events sends a comment, so no proxy closes it. Defaults to 25 s. */
  readonly keepAliveMs?: number;
}

/** How large a body may be, in bytes. */
export interface Limits {
  readonly json?: number;
  readonly form?: number;
}

/**
 * What the runtime knows of a request that `Request` doesn't carry: given by its adapter, as
 * `server.fetch(request, { ip, host })`. The adapter decides what to trust (a proxy's
 * `X-Forwarded-For`).
 */
export interface Connection {
  /** The caller's address. */
  readonly ip?: string;
  /** The host the caller asked for. */
  readonly host?: string;
}

/** A request as the server knows it: its id, and its connection. */
export interface Exchange extends Connection {
  readonly id: string;
}

/** The app's context over an API: the routes it writes. A module of `/app` serves them. */
export interface Context<A extends AnyApi, Ctx> {
  /** A resource's routes, against its contract, one of the API's. */
  routes<const C extends A['contracts'][number]>(contract: C): Routes<C, Ctx>;
}

/**
 * The app's context over its API, once, and the routes written with it; a module of `/app`
 * serves them. `Ctx` is what `context` returns, and `entry.meta` what the API's `meta` schema
 * made of each operation's.
 */
export function defineContext<const A extends AnyApi, Ctx>(
  api: A,
  options: ContextOptions<Ctx, MetaOf<A>>,
): Context<A, Ctx> {
  // The server works with any meta: the types above are what the app sees of it.
  const loose = options as unknown as ContextOptions<Ctx>;
  const context: Context<A, Ctx> = {
    routes: (contract) => new Routes(contract),
  };

  contexts.set(context, { api, options: loose as ContextOptions<unknown> });

  return context;
}

/** Each context's API and options, for an app that binds its modules' operations with its own. */
const contexts = new WeakMap<object, { api: AnyApi; options: ContextOptions<unknown> }>();

/** What an app gives its modules: the options a module's context leaves out. */
export type Inherited = Pick<
  ContextOptions<unknown>,
  'translate' | 'problem' | 'limits' | 'emptyBody' | 'keepAliveMs' | 'macros'
>;

/** The code of each status an operation may get without naming it: a 404, a 413, a 500. */
export type StatusCodes = { readonly [status: number]: string };

/** What only the app says, for every module's operations: its codes and its log. */
export interface AppSettings {
  readonly statusCodes: StatusCodes;
  /** What the app's log should know: a refusal not declared, an answer not allowed, a bug. */
  readonly report?: (report: Report, request: Request) => void;
}

/** A context's options with the app's: what an operation runs with. */
export type ServerOptions<Ctx> = ContextOptions<Ctx> & AppSettings;

/**
 * A module's operations, bound by its app: the context's options, the app's where the context
 * says nothing, and what only the app says.
 */
export function bindModule<Ctx>(
  context: Context<AnyApi, Ctx>,
  routes: readonly Routes<Contract, Ctx>[],
  inherited: Inherited,
  settings: AppSettings,
): Bound[] {
  const known = contexts.get(context);

  if (!known) {
    throw new TypeError('Not a context of defineContext');
  }

  const options: Record<string, unknown> = { ...inherited };

  for (const [name, value] of Object.entries(known.options)) {
    if (value !== undefined) {
      options[name] = value;
    }
  }

  // Macros by key: the app's, and the context's over them.
  options['macros'] = { ...inherited.macros, ...known.options.macros };

  return bind({ ...(options as unknown as ContextOptions<Ctx>), ...settings }, known.api, routes);
}
