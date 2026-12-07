import type {
  Answers,
  Api,
  Bytes,
  Contract,
  ErrorBody,
  EventData,
  EventStream,
  FormBody,
  HttpMethod,
  Json,
  Operation,
} from './contract.js';
import type { InputOf, Issue, OutputOf, Schema } from './schema.js';

/*
 * What a contract means for TypeScript: an operation by its method and path, what a call of it
 * sends and gets, what a handler takes and answers. Types alone: nothing here runs.
 */

type Empty = Record<never, never>;

/** The statuses of `Override` replace the same ones of `Base`. */
type Over<Base, Override> = Omit<Base, keyof Override> & Override;

/** An operation as the client sees it: its answers over the API's common ones. */
export interface Resolved<O extends Operation = Operation, R extends Answers = Answers> {
  readonly operation: O;
  readonly response: R;
}

/** Every operation of an API, as a union. */
export type OperationsOf<A> = A extends Api<infer C> ? C[number][number] : never;

type CommonOf<A> = A extends Api<readonly Contract[], infer Common> ? Common : Empty;

/** The operation at a method and path of a list of operations. */
export type OperationAt<O extends Operation, M extends HttpMethod, P> = Extract<
  O,
  { readonly method: M; readonly path: P }
>;

/** The operation of an API at a method and path, its answers over the common ones. */
export type At<A, M extends HttpMethod, P> =
  OperationAt<OperationsOf<A>, M, P> extends infer O extends Operation
    ? O extends Operation
      ? Resolved<O, Over<CommonOf<A>, O['response']>>
      : never
    : never;

/* Statuses */

type Is2xx<S> = `${S & number}` extends `2${string}` ? true : false;

/** The statuses an operation answers with a body or none: its successes. */
export type SuccessStatus<R> = { [S in keyof R]: Is2xx<S> extends true ? S : never }[keyof R] &
  number;

/** The statuses of an operation's errors. */
export type ErrorStatus<R> = { [S in keyof R]: Is2xx<S> extends true ? never : S }[keyof R] &
  number;

/** The codes a status may answer with. */
export type CodesAt<R, S extends keyof R> = R[S] extends readonly (infer C extends string)[]
  ? C
  : R[S] extends string
    ? R[S]
    : never;

type IsStream<O> = O extends Operation
  ? O['response'][SuccessStatus<O['response']>] extends EventStream
    ? true
    : false
  : false;

/** The paths of one method, without the streams of events (the stream clients read those). */
export type PathsOf<O extends Operation, M extends HttpMethod> =
  Extract<O, { readonly method: M }> extends infer X
    ? X extends Operation
      ? IsStream<X> extends true
        ? never
        : X['path']
      : never
    : never;

/** The paths of one method, GET by default, whose success is a stream of events. */
export type StreamPathsOf<O extends Operation, M extends HttpMethod = 'GET'> =
  Extract<O, { readonly method: M }> extends infer X
    ? X extends Operation
      ? IsStream<X> extends true
        ? X['path']
        : never
      : never
    : never;

/* Events */

/** The events of a stream operation, by name. */
export type EventsOf<X> =
  X extends Resolved<Operation, infer R>
    ? R[SuccessStatus<R>] extends EventStream<infer E>
      ? E
      : never
    : never;

/** What an event's handler gets. */
export type EventDataOf<D extends EventData> = D extends Schema
  ? OutputOf<D>
  : D extends Json<infer T>
    ? T
    : never;

/** A handler per event, each optional, getting its data. */
export type EventHandlers<E> = {
  readonly [N in keyof E]?: E[N] extends EventData ? (data: EventDataOf<E[N]>) => void : never;
};

/** An event of a stream as its server sends it: `{ event, data }`, the data as its schema takes it. */
export type EventIn<E> = {
  [N in keyof E]: {
    readonly event: N;
    readonly data: E[N] extends Schema ? InputOf<E[N]> : E[N] extends Json<infer T> ? T : never;
  };
}[keyof E];

/* Bodies */

/** A body as the client reads it; a stream's goes to its handlers, so nothing is left. */
export type BodyOut<B> = B extends Schema
  ? OutputOf<B>
  : B extends Json<infer T>
    ? T
    : B extends null
      ? undefined
      : B extends Bytes
        ? Blob
        : B extends EventStream
          ? undefined
          : unknown;

/** A body as a handler gives it: the schema's input, which the server checks and turns into its output. */
export type BodyIn<B> = B extends Schema
  ? InputOf<B>
  : B extends Json<infer T>
    ? T
    : B extends Bytes
      ? Blob | ReadableStream<Uint8Array> | Uint8Array | string
      : B extends EventStream<infer E>
        ? AsyncIterable<EventIn<E>>
        : never;

/* A call */

type PathNames<P extends string> = P extends `${string}:${infer Name}/${infer Rest}`
  ? Name | PathNames<`/${Rest}`>
  : P extends `${string}:${infer Name}`
    ? Name
    : never;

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

/** The keys the client gives itself (its `headers()`) may still be given by a call: they are optional there. */
type Provide<Value, Provided extends string> = Omit<Value, Provided> & {
  readonly [K in keyof Value & Provided]?: Value[K] | undefined;
};

type HeadersPart<O extends Operation, Provided extends string> = Part<
  'headers',
  Provide<
    Loose<O extends { readonly headers: infer S extends Schema } ? InputOf<S> : Empty>,
    Provided
  > & {
    readonly [name: string]: string | undefined;
  }
>;

type BodyPart<O extends Operation> = O extends { readonly body: FormBody }
  ? { readonly body: FormData }
  : O extends { readonly body: infer S extends Schema }
    ? Part<'body', InputOf<S>>
    : Empty;

interface CallOptions {
  readonly signal?: AbortSignal | undefined;
  /** Merged into this request's `fetch` options: `{ cache: 'no-store' }`, Next.js's `next`. */
  readonly init?: RequestInit | undefined;
}

/*
 * The input of a call is built per operation (`X extends Resolved ? … : never`): parts
 * intersected across every path of a method at once would make a union of their product.
 */

export type CallInput<X extends Resolved, Provided extends string = never> = X extends Resolved
  ? ParamsPart<X['operation']> &
      QueryPart<X['operation']> &
      HeadersPart<X['operation'], Provided> &
      BodyPart<X['operation']> &
      CallOptions
  : never;

/** The input, left out when nothing in it is required. */
export type CallArgs<X extends Resolved, Provided extends string = never> = X extends Resolved
  ? Empty extends CallInput<X, Provided>
    ? [input?: CallInput<X, Provided>]
    : [input: CallInput<X, Provided>]
  : never;

/** What a link to a GET takes: its params and query, nothing a request alone carries. */
export type HrefInput<X extends Resolved> = X extends Resolved
  ? ParamsPart<X['operation']> & QueryPart<X['operation']>
  : never;

export type HrefArgs<X extends Resolved> = X extends Resolved
  ? Empty extends HrefInput<X>
    ? [input?: HrefInput<X>]
    : [input: HrefInput<X>]
  : never;

/* A result */

export type Success<R> = {
  [S in SuccessStatus<R>]: { readonly ok: true; readonly status: S; readonly data: BodyOut<R[S]> };
}[SuccessStatus<R>];

/** An error the operation declares: its status, and the error body with one of its codes. */
export type Refused<R> = {
  [S in ErrorStatus<R>]: {
    readonly ok: false;
    readonly kind: 'refused';
    readonly status: S;
    readonly error: ErrorBody<CodesAt<R, S>>;
    /** The id the server gave the request (`x-request-id`): what finds its log line. */
    readonly requestId?: string;
  };
}[ErrorStatus<R>];

/** The error body a client's `fallback` gives a failure the server sent none for. */
type Filled<E, Otherwise = Empty> = [E] extends [never] ? Otherwise : { readonly error: E };

/**
 * An answer the operation doesn't describe: a status it doesn't declare, or an error page that
 * isn't JSON (a proxy's 502). `error` is the parsed body or its text; on a client with a
 * `fallback`, what it made of the failure.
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

/** A call that failed. `E`: the error body a client with a `fallback` gives every failure. */
export type Failure<R = Answers, E = never> =
  | Refused<R>
  | Unexpected<E>
  | NetworkFailure<E>
  | Invalid<E>;

/** A failure the server sent no error body for: what a client's `fallback` takes. */
export type Unanswered = Unexpected | NetworkFailure | Invalid;

/** The outcome of a call, plain data: a Server Action returns it as it is. */
export type Result<X extends Resolved, E = never> =
  | Success<X['response']>
  | Failure<X['response'], E>;

/* A handler */

type Output<S, Otherwise> = S extends Schema ? OutputOf<S> : Otherwise;

/** What a handler gets once the request passed: each part's schema output. */
export interface RequestOf<O extends Operation> {
  readonly params: Output<O['params'], { readonly [K in PathNames<O['path']>]: string }>;
  readonly query: Output<O['query'], undefined>;
  readonly headers: Output<O['headers'], undefined>;
  readonly body: O['body'] extends FormBody ? FormData : Output<O['body'], undefined>;
}

/** Any API, for a function that takes one. */
export type AnyApi = Api;
