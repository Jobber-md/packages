import type {
  Answers,
  Api,
  Bytes,
  Contract,
  EventData,
  EventStream,
  HttpMethod,
  Json,
  Meta,
  Only,
  Operation,
} from './contract.js';
import type { InputOf, OutputOf, Schema } from './schema.js';

/*
 * What a contract means for TypeScript: an operation by its method and path, what a call of it
 * sends and gets, what a handler takes and answers. Types alone: nothing here runs.
 */

export type Empty = Record<never, never>;

/** Any API, for a function that takes one. */
export type AnyApi = Api;

/** Every operation of an API, as a union. */
export type OperationsOf<A> = A extends Api<infer C> ? C[number][number] : never;

type CommonOf<A> = A extends Api<readonly Contract[], infer Common> ? Common : Empty;

/** What an API's schema makes of its operations' `meta`. */
export type MetaOf<A> = A extends Api<readonly Contract[], Answers, infer M> ? M : Meta;

/** The codes an error's answer names: one, several, or `only(…)`. */
type CodesIn<A> =
  A extends Only<infer C>
    ? C[number]
    : A extends readonly (infer C extends string)[]
      ? C
      : A & string;

/**
 * An operation's answers over the API's common ones: at a status both name, the codes of both,
 * unless the operation's are `only(…)`; the rest as either says.
 */
export type MergedAnswers<Common, R> = {
  readonly [S in keyof Common | keyof R]: S extends keyof R
    ? S extends keyof Common
      ? R[S] extends Only
        ? R[S]
        : readonly [CodesIn<Common[S]> | CodesIn<R[S]>, ...(CodesIn<Common[S]> | CodesIn<R[S]>)[]]
      : R[S]
    : S extends keyof Common
      ? Common[S]
      : never;
};

/**
 * The operation of an API at a method and path, its answers over the API's common ones: what
 * the client sees of it.
 */
export type At<A, M extends HttpMethod, P> =
  Extract<OperationsOf<A>, { readonly method: M; readonly path: P }> extends infer O
    ? O extends Operation
      ? Omit<O, 'response'> & { readonly response: MergedAnswers<CommonOf<A>, O['response']> }
      : never
    : never;

type Is2xx<S> = `${S & number}` extends `2${string}` ? true : false;

/** The statuses an operation answers with a body or none: its successes. */
export type SuccessStatus<R> = { [S in keyof R]: Is2xx<S> extends true ? S : never }[keyof R] &
  number;

/** The statuses of an operation's errors. */
export type ErrorStatus<R> = { [S in keyof R]: Is2xx<S> extends true ? never : S }[keyof R] &
  number;

/** The codes a status may answer with. */
export type CodesAt<R, S extends keyof R> = CodesIn<R[S]>;

/** The paths of one method. */
export type PathsOf<O, M extends HttpMethod> =
  Extract<O, { readonly method: M }> extends infer X
    ? X extends Operation
      ? X['path']
      : never
    : never;

/** The events of an operation whose success is a stream, by name; `never` for any other. */
export type EventsOf<O> = O extends Operation
  ? O['response'][SuccessStatus<O['response']>] extends EventStream<infer E>
    ? E
    : never
  : never;

/** The GETs whose success is a stream of events: what a subscription opens. */
export type StreamPathsOf<O> = O extends Operation
  ? O['method'] extends 'GET'
    ? [EventsOf<O>] extends [never]
      ? never
      : O['path']
    : never
  : never;

type DataOf<D> = D extends Schema ? OutputOf<D> : D extends Json<infer T> ? T : never;

/** A handler per event, each optional, getting its data. */
export type EventHandlers<E> = {
  readonly [N in keyof E]?: E[N] extends EventData ? (data: DataOf<E[N]>) => void : never;
};

/** An event of a stream as its server sends it: `{ event, data }`, the data as its schema takes it. */
type EventIn<E> = {
  [N in keyof E]: {
    readonly event: N;
    readonly data: E[N] extends Schema ? InputOf<E[N]> : E[N] extends Json<infer T> ? T : never;
  };
}[keyof E];

/** A body as the client reads it; a stream's goes to its handlers, so nothing is left. */
export type BodyOut<B> = B extends Schema
  ? OutputOf<B>
  : B extends Json<infer T>
    ? T
    : B extends Bytes
      ? Blob
      : undefined;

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

/** The names of a path's `:name` segments. */
export type PathNames<P extends string> = P extends `${string}:${infer Name}/${infer Rest}`
  ? Name | PathNames<`/${Rest}`>
  : P extends `${string}:${infer Name}`
    ? Name
    : never;

/** Each operation of an API with the API's common answers merged into its own. */
type Resolved<A> =
  A extends Api<readonly Contract[], infer Common>
    ? OperationsOf<A> extends infer O
      ? O extends Operation
        ? Omit<O, 'response'> & { readonly response: MergedAnswers<Common, O['response']> }
        : never
      : never
    : never;

/**
 * The APIs of an app's modules as one, for a client that calls them all: each operation keeps
 * its own API's common answers. `defineClient<JoinApis<[typeof core, typeof billing]>>()`.
 */
export type JoinApis<As extends readonly AnyApi[]> = Api<
  readonly [readonly { [I in keyof As]: Resolved<As[I]> }[number][]],
  Empty
>;

/** A function's input, left out when nothing in it is required. */
export type Args<Input> = Empty extends Input ? [input?: Input] : [input: Input];
