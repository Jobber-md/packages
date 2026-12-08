/*
 * The client's types: what a call takes (by operation), what it gives (plain data a Server
 * Action returns as it is), and both by a call's address, for code that hands them around.
 */

import type { Answers, FormBody, HttpMethod, Operation, Problem } from '../contract/contract.js';
import type { InputOf, Issue, Schema } from '../contract/schema.js';
import type {
  AnyApi,
  At,
  BodyOut,
  CodesAt,
  Empty,
  ErrorStatus,
  EventHandlers,
  EventsOf,
  OperationsOf,
  PathNames,
  PathsOf,
  SuccessStatus,
} from '../contract/types.js';

/*
 * What a call takes, built per operation (`O extends Operation ? … : never`): parts intersected
 * across every path of a method at once would make a union of their product.
 */

/** A field the client may leave out may be given as `undefined` too: it isn't sent then. */
type Loose<Value> = {
  [K in keyof Value]: undefined extends Value[K] ? Value[K] | undefined : Value[K];
};

/** A part of the input, required when anything in it is, and left out when it may be `undefined`. */
type Part<Name extends string, Value> = Empty extends Value
  ? { readonly [K in Name]?: Value | undefined }
  : undefined extends Value
    ? { readonly [K in Name]?: Value }
    : { readonly [K in Name]: Value };

type ParamsPart<O extends Operation> = O extends { readonly params: infer S extends Schema }
  ? Part<'params', Loose<InputOf<S>>>
  : [PathNames<O['path']>] extends [never]
    ? Empty
    : { readonly params: { readonly [K in PathNames<O['path']>]: string | number } };

type QueryPart<O extends Operation> = O extends { readonly query: infer S extends Schema }
  ? Part<'query', Loose<InputOf<S>>>
  : Empty;

/**
 * Headers are never required of a call: the client's `headers()` gives the usual ones, and a
 * checking client checks them all by the operation's schema before the request goes.
 */
interface HeadersPart<O extends Operation> {
  readonly headers?:
    | (Partial<
        Loose<O extends { readonly headers: infer S extends Schema } ? InputOf<S> : Empty>
      > & {
        readonly [name: string]: string | undefined;
      })
    | undefined;
}

type BodyPart<O extends Operation> = O extends { readonly body: FormBody }
  ? { readonly body: FormData }
  : O extends { readonly body: infer S extends Schema }
    ? Part<'body', InputOf<S>>
    : Empty;

/** A stream's handlers, one per event: required of an operation whose success is a stream. */
type EventsPart<O extends Operation> = [EventsOf<O>] extends [never]
  ? Empty
  : { readonly events: EventHandlers<EventsOf<O>> };

interface CallOptions {
  readonly signal?: AbortSignal | undefined;
  /** Merged into this request's `fetch` options: `{ cache: 'no-store' }`, Next.js's `next`. */
  readonly init?: RequestInit | undefined;
}

/** What a link to a GET takes: its params and query, nothing a request alone carries. */
export type HrefInput<O> = O extends Operation ? ParamsPart<O> & QueryPart<O> : never;

/** What a call of an operation takes. */
export type CallInput<O> = O extends Operation
  ? HrefInput<O> & HeadersPart<O> & BodyPart<O> & EventsPart<O> & CallOptions
  : never;

/* What a call gives: plain data, a Server Action returns it as it is. */

export type Success<R> = {
  [S in SuccessStatus<R>]: { readonly ok: true; readonly status: S; readonly data: BodyOut<R[S]> };
}[SuccessStatus<R>];

/** An error the operation declares: its status, and the problem with one of its codes. */
export type Refused<R> = {
  [S in ErrorStatus<R>]: {
    readonly ok: false;
    readonly kind: 'refused';
    readonly status: S;
    readonly error: Problem<CodesAt<R, S>>;
    /** The id the server gave the request (`x-request-id`): what finds its log line. */
    readonly requestId?: string;
  };
}[ErrorStatus<R>];

/** The problem a client's `fallback` gives a failure the server sent none for. */
type Filled<E, Otherwise = Empty> = [E] extends [never] ? Otherwise : { readonly error: E };

/**
 * An answer the operation doesn't describe: a status it doesn't declare, or an error page that
 * isn't a problem of this API (a proxy's 502). `error` is the parsed body or its text; on a
 * client with a `fallback`, what it made of the failure.
 */
export type Unexpected<E = never> = {
  readonly ok: false;
  readonly kind: 'unexpected';
  readonly status: number;
  readonly requestId?: string;
} & Filled<E, { readonly error: unknown }>;

/** No response at all: the network, or a server that can't be reached. */
export type NetworkFailure<E = never> = {
  readonly ok: false;
  readonly kind: 'network';
  readonly message: string;
} & Filled<E>;

/**
 * A part that didn't pass its schema, on a client that checks: the request wasn't sent, or the
 * response (`status` then) isn't what the contract says.
 */
export type Invalid<E = never> = {
  readonly ok: false;
  readonly kind: 'invalid';
  readonly part: 'params' | 'query' | 'headers' | 'body' | 'response';
  readonly issues: readonly Issue[];
  readonly status?: number;
} & Filled<E>;

/** A call that failed. `E`: the problem a client with a `fallback` gives every failure. */
export type Failure<R = Answers, E = never> =
  | Refused<R>
  | Unexpected<E>
  | NetworkFailure<E>
  | Invalid<E>;

/** A failure the server sent no problem for: what a client's `fallback` takes. */
export type Unanswered = Unexpected | NetworkFailure | Invalid;

/** The outcome of a call of an operation, plain data: a Server Action returns it as it is. */
export type Result<O, E = never> = O extends Operation
  ? Success<O['response']> | Failure<O['response'], E>
  : never;

/** What a call gives: the data of a success when it throws, its result otherwise. */
export type Outcome<O, E, Throws extends boolean> = O extends Operation
  ? Throws extends true
    ? Success<O['response']>['data']
    : Result<O, E>
  : never;

/*
 * The types of a call named by its address, for code that hands a call's parts around: a form's
 * input, a loader's data, a Server Action's result.
 *
 *   type Flows = DataOf<typeof api, 'GET', '/flows'>;
 */

/** What a call takes. */
export type CallInputOf<
  A extends AnyApi,
  M extends HttpMethod,
  Path extends PathsOf<OperationsOf<A>, M>,
> = CallInput<At<A, M, Path>>;

/** What a call gives. `E`: the problem of a client with a `fallback`. */
export type ResultOf<
  A extends AnyApi,
  M extends HttpMethod,
  Path extends PathsOf<OperationsOf<A>, M>,
  E = never,
> = Result<At<A, M, Path>, E>;

/** The data of a call's successes: what a call that throws gives. */
export type DataOf<
  A extends AnyApi,
  M extends HttpMethod,
  Path extends PathsOf<OperationsOf<A>, M>,
> = Outcome<At<A, M, Path>, never, true>;
