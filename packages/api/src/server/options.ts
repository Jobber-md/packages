import type { Answers, Entry, Problem } from '../contract/contract.js';
import type { Issue } from '../contract/schema.js';

/*
 * What an app says once for its modules' operations, and a module may say for its own (its
 * texts, its problem, its limits), what only the app says, and what a refusal is.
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

/** What `fail` throws, and what a middleware throws to refuse; an app's own errors become one through `refusalOf`. */
export class Refusal extends Error {
  readonly init: RefusalInit;

  constructor(init: RefusalInit) {
    super(init.code ?? `Refused with ${String(init.status)}`);
    this.name = 'Refusal';
    this.init = init;
  }
}

/* The options. */

/** What a module's operations tell the app's log. */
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

/**
 * How operations answer: the app's for every module, a module's own (`new Api({ … })`) over the
 * app's where it gives one.
 */
export interface ApiOptions {
  /**
   * The errors any operation may answer without naming them: a request that doesn't pass its
   * schema (400), a request without the right to it (401). An operation's own codes at that
   * status add to them. The client's are the contracts' (`defineContracts(…, { common })`).
   */
  readonly common?: Answers;
  /**
   * An app's own error as a refusal; `null`: a bug, answered 500. A `Refusal`, or an error that
   * extends it, needs none. `entry` is the operation's, none for an error before one was found
   * (a body too large for the adapter).
   */
  readonly refusalOf?: (
    error: unknown,
    request: Request,
    entry: Entry | undefined,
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
    entry: Entry | undefined,
    headers: Headers,
  ) => Problem | Promise<Problem>;
  /**
   * How many bytes a body may have, counted as it is read: a JSON body (1 MiB by default), an
   * upload of `formData()` (10 MiB by default). A larger one is a 413, before its handler. Of an
   * upload read as it comes, `form` counts all but its files: what is held in memory.
   */
  readonly limits?: Limits;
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
 * `app.fetch(request, { ip, host })`. The adapter decides what to trust (a proxy's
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

/** The code of each status an operation may get without naming it: a 404, a 413, a 500. */
export type StatusCodes = { readonly [status: number]: string };

/** What only the app says, for every module's operations: its codes and its log. */
export interface AppSettings {
  readonly statusCodes: StatusCodes;
  /** What the app's log should know: a refusal not declared, an answer not allowed, a bug. */
  readonly report?: (report: Report, request: Request) => void;
}

/** A module's options over the app's, and what only the app says: what an operation runs with. */
export type RunOptions = ApiOptions & AppSettings;
