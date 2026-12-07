import { isSchema } from './schema.js';
import type { Schema } from './schema.js';

/*
 * An API described once, a resource at a time: each operation's method and full path, the
 * schemas of what it takes, and every answer it gives by status. A success is its body; an error
 * is its code, which is also the key of its text in the app's languages.
 *
 *   export const flows = defineContract([
 *     {
 *       method: 'POST',
 *       path: '/flows/:flow/publish',
 *       body: PublishSchema,
 *       response: {
 *         200: FlowSchema,
 *         403: 'flows.publish.forbidden',
 *         409: ['flows.publish.draft-empty', 'flows.closed'],
 *       },
 *     },
 *   ]);
 *
 *   export const api = defineContracts([flows, people], {
 *     common: { 400: 'errors.validation', 401: 'errors.session-required' },
 *   });
 */

export const HTTP_METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] as const;

export type HttpMethod = (typeof HTTP_METHODS)[number];

/** JSON known by its type alone: nothing checks it. */
export interface Json<T = unknown> {
  readonly kind: 'json';
  /** For TypeScript only: never set. */
  readonly '~type'?: T;
}

/** A file: its bytes, a `Blob` on the client. */
export interface Bytes {
  readonly kind: 'bytes';
}

/** A request body sent as `FormData`, an upload. */
export interface FormBody {
  readonly kind: 'form';
}

/** What an event's data is: checked by a schema, or known by its type alone. */
export type EventData = Schema | Json;

export type Events = { readonly [name: string]: EventData };

/** Server-sent events, each `{ event, data }` by its name. */
export interface EventStream<E extends Events = Events> {
  readonly kind: 'stream';
  readonly events: E;
}

/** An error's code, and the key of its text: `flows.publish.forbidden`. */
export type ErrorCode = string;

/** The codes one status may answer with: one, or several when it has several reasons. */
export type Codes = ErrorCode | readonly [ErrorCode, ...ErrorCode[]];

/** A success's body; `null` for none (204, or a status that says it all). */
export type Body = Schema | Json | Bytes | EventStream | null;

/** What a status answers: a body, or an error's code(s). */
export type Answer = Body | Codes;

export type Answers = { readonly [status: number]: Answer };

export interface Operation {
  readonly method: HttpMethod;
  /** Absolute and whole, a `:name` for a segment: `/flows/:flow/publish`. */
  readonly path: `/${string}`;
  /** Open to anyone; every other operation needs a session, and the server says 401 without one. */
  readonly session?: false;
  /** The path's params, all of them. Without it each is a string, as the path gives it. */
  readonly params?: Schema;
  /** The query, its values as strings: a schema coerces what isn't one. */
  readonly query?: Schema;
  /** The operation's own headers, lowercase. */
  readonly headers?: Schema;
  /** A JSON body, or `formData()` for an upload. */
  readonly body?: Schema | FormBody;
  /** Every answer by status: the successes' bodies, the errors' codes. */
  readonly response: Answers;
}

/** A resource's operations. */
export type Contract = readonly Operation[];

/**
 * The error body every refusal has, whoever answers it: its code, its text in the caller's
 * language, and for a request that didn't pass its schema the fields' texts by dotted path.
 */
export interface ErrorBody<Code extends string = string> {
  readonly code: Code;
  readonly text: string;
  /** The texts of the fields that didn't pass, by dotted path: `{ 'names.ro': ['…'] }`. */
  readonly fields?: Readonly<Record<string, readonly string[]>>;
  /** What exactly is wrong, when the server says: each issue, or what a code lists. */
  readonly details?: readonly Readonly<Record<string, unknown>>[];
}

export const json = <T>(): Json<T> => ({ kind: 'json' });

export const bytes = (): Bytes => ({ kind: 'bytes' });

export const formData = (): FormBody => ({ kind: 'form' });

export const stream = <const E extends Events>(events: E): EventStream<E> => ({
  kind: 'stream',
  events,
});

/**
 * A resource's operations as they are written: each method, path, status and code keeps its
 * literal type. A path that isn't absolute, or two operations at one address, throw here.
 */
export function defineContract<const C extends Contract>(operations: C): C {
  index(operations, {});

  return operations;
}

/** One operation, with all a server or a checking client needs at run time. */
export interface Entry {
  /** `POST /flows/:flow/publish`. */
  readonly address: string;
  readonly method: HttpMethod;
  readonly path: string;
  readonly session: boolean;
  readonly params?: Schema;
  readonly query?: Schema;
  readonly headers?: Schema;
  readonly body?: Schema | FormBody;
  /** The operation's answers over the common ones. */
  readonly response: Answers;
  /** The operation as written. */
  readonly operation: Operation;
}

/** Every contract of an API, and the errors any of their operations may answer. */
export interface Api<
  C extends readonly Contract[] = readonly Contract[],
  Common extends Answers = Answers,
> {
  readonly contracts: C;
  readonly common: Common;
  /** Every operation by its address. */
  readonly operations: { readonly [address: string]: Entry };
}

export interface ApiInit<Common extends Answers> {
  /**
   * The errors any operation may answer without naming them: a request that doesn't pass its
   * schema (400), no session (401). An operation's own answer at that status wins.
   */
  readonly common?: Common;
}

/**
 * The API: every contract, and every operation by its address. Two operations at one address
 * throw here, as the module loads.
 */
export function defineContracts<
  const C extends readonly Contract[],
  const Common extends Answers = Record<never, never>,
>(contracts: C, init: ApiInit<Common> = {}): Api<C, Common> {
  const common = (init.common ?? {}) as Common;
  const operations: Record<string, Entry> = {};

  for (const contract of contracts) {
    Object.assign(operations, index(contract, common, operations));
  }

  return { contracts, common, operations };
}

function index(
  contract: Contract,
  common: Answers,
  taken: Readonly<Record<string, Entry>> = {},
): Record<string, Entry> {
  const entries: Record<string, Entry> = {};

  for (const operation of contract) {
    if (!operation.path.startsWith('/')) {
      throw new TypeError(`${operation.method} ${operation.path}: the path isn't absolute`);
    }

    const address = `${operation.method} ${operation.path}`;

    if (entries[address] || taken[address]) {
      throw new TypeError(`${address} is in the contracts twice`);
    }

    entries[address] = {
      address,
      method: operation.method,
      path: operation.path,
      session: operation.session !== false,
      ...(operation.params && { params: operation.params }),
      ...(operation.query && { query: operation.query }),
      ...(operation.headers && { headers: operation.headers }),
      ...(operation.body && { body: operation.body }),
      response: { ...common, ...operation.response },
      operation,
    };
  }

  return entries;
}

/** The codes an answer names: none for a body. */
export function codesOf(answer: Answer | undefined): readonly ErrorCode[] {
  if (typeof answer === 'string') {
    return [answer];
  }

  return Array.isArray(answer) ? (answer as readonly ErrorCode[]) : [];
}

/** The marker of a body, `null` for none, `undefined` for a schema or an error's codes. */
export function bodyKind(
  answer: Answer | FormBody | undefined,
): 'json' | 'bytes' | 'form' | 'stream' | null | undefined {
  if (answer === null) {
    return null;
  }

  if (
    answer === undefined ||
    typeof answer === 'string' ||
    Array.isArray(answer) ||
    isSchema(answer)
  ) {
    return undefined;
  }

  return (answer as Json | Bytes | FormBody | EventStream).kind;
}
