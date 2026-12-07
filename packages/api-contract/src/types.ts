import type {
  Bytes,
  Contract,
  EventData,
  EventStream,
  FormBody,
  Group,
  HttpMethod,
  Json,
  NoBody,
  Operation,
  ParamSchemas,
  Responses,
} from './contract.js';
import type { InputOf, Issue, OutputOf, Schema } from './schema.js';

/*
 * What a contract means for TypeScript: its operations by address, what a call of one sends and
 * gets, what a handler takes and answers. Types alone: nothing here runs.
 */

type Empty = Record<never, never>;

/** Every operation of a group, its groups' too, as a union. */
type OperationsOf<G> = {
  [K in keyof G]: G[K] extends Operation ? G[K] : OperationsOf<G[K]>;
}[keyof G];

type AddressOf<O extends Operation> = `${O['method']} ${O['path']}`;

/** The statuses of `Override` replace the same ones of `Base`. */
type Over<Base, Override> = Omit<Base, keyof Override> & Override;

/**
 * An operation as a contract sees it: its responses over the common ones, the contract's headers
 * beside its own, and the contract's schemas of params by name.
 */
export interface Resolved<
  O extends Operation = Operation,
  R extends Responses = Responses,
  H = unknown,
  P = unknown,
> {
  readonly operation: O;
  readonly responses: R;
  readonly contractHeaders: H;
  readonly contractParams: P;
}

/** A contract's operations by address: `Operations<typeof api>['POST /flows/:flow/publish']`. */
export type Operations<C> =
  C extends Contract<infer G, infer Common, infer H, infer P>
    ? {
        [O in Extract<OperationsOf<G>, Operation> as AddressOf<O>]: O extends Operation
          ? Resolved<O, Over<Common, O['responses']>, H, P>
          : never;
      }
    : never;

/** The addresses of a contract: `'GET /flows' | 'POST /flows/:flow/publish' | …`. */
export type Address<C> = keyof Operations<C> & string;

export type OperationAt<C, A extends Address<C>> = Operations<C>[A];

/** The paths of one method, without the streams of events (the stream clients read those). */
export type PathsOf<C, M extends HttpMethod> = {
  [A in Address<C>]: A extends `${M} ${infer Path}`
    ? IsStream<Operations<C>[A]> extends true
      ? never
      : Path
    : never;
}[Address<C>];

/** The paths of one method, GET by default, whose success is a stream of events. */
export type StreamPathsOf<C, M extends HttpMethod = 'GET'> = {
  [A in Address<C>]: A extends `${M} ${infer Path}`
    ? IsStream<Operations<C>[A]> extends true
      ? Path
      : never
    : never;
}[Address<C>];

export type At<
  C,
  M extends HttpMethod,
  Path extends string,
> = `${M} ${Path}` extends infer A extends Address<C> ? Extract<Operations<C>[A], Resolved> : never;

/* Statuses */

type Is2xx<S> = `${S & number}` extends `2${string}` ? true : false;

type SuccessStatuses<R> = { [S in keyof R]: Is2xx<S> extends true ? S : never }[keyof R];

type IsStream<X> =
  X extends Resolved<Operation, infer R>
    ? R[SuccessStatuses<R>] extends EventStream
      ? true
      : false
    : false;

/** The events of a stream operation, by name. */
export type EventsOf<X> =
  X extends Resolved<Operation, infer R>
    ? R[SuccessStatuses<R>] extends EventStream<infer E>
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

/** An event of a stream operation as its server sends it: `{ event, data }`, the data as its schema takes it. */
export type EventOf<X> = {
  [N in keyof EventsOf<X>]: {
    readonly event: N;
    readonly data: EventsOf<X>[N] extends Schema
      ? InputOf<EventsOf<X>[N]>
      : EventsOf<X>[N] extends Json<infer T>
        ? T
        : never;
  };
}[keyof EventsOf<X>];

/* Bodies */

/** A response's body as the client reads it; a stream's is read by its handlers, so nothing is left. */
export type BodyOut<B> = B extends Schema
  ? OutputOf<B>
  : B extends Json<infer T>
    ? T
    : B extends NoBody
      ? undefined
      : B extends Bytes
        ? Blob
        : B extends EventStream
          ? undefined
          : unknown;

/** A response's body as a handler gives it: the schema's input, which the server checks and turns into its output. */
export type BodyIn<B> = B extends Schema
  ? InputOf<B>
  : B extends Json<infer T>
    ? T
    : B extends NoBody
      ? undefined
      : unknown;

/** The body of an error the contract's `commonResponses` declare, by any of their statuses. */
export type ErrorOf<C> =
  C extends Contract<Group, infer Common>
    ? { [S in keyof Common]: Is2xx<S> extends true ? never : BodyOut<Common[S]> }[keyof Common]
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

/** A param the contract names a schema for takes its input; any other, a string or a number. */
type NamedParams<Names extends string, P> = {
  readonly [K in Names]: K extends keyof P ? InputOf<P[K]> : string | number;
};

type ParamsPart<X extends Resolved> = X['operation'] extends {
  readonly params: infer S extends Schema;
}
  ? Part<'params', Loose<InputOf<S>>>
  : [PathNames<X['operation']['path']>] extends [never]
    ? Empty
    : { readonly params: NamedParams<PathNames<X['operation']['path']>, X['contractParams']> };

type QueryPart<O extends Operation> = O extends { readonly query: infer S extends Schema }
  ? Part<'query', Loose<InputOf<S>>>
  : Empty;

type SchemaInput<S> = S extends Schema ? InputOf<S> : Empty;

/** The keys the client gives itself (its `headers()`) may still be given by a call: they are optional there. */
type Provide<Value, Provided extends string> = Omit<Value, Provided> & {
  readonly [K in keyof Value & Provided]?: Value[K] | undefined;
};

type HeadersPart<X extends Resolved, Provided extends string> = Part<
  'headers',
  Provide<
    Loose<SchemaInput<X['contractHeaders']> & SchemaInput<X['operation']['headers']>>,
    Provided
  > & { readonly [name: string]: string | undefined }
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
 * The input of a call, and of a link, is built per operation (`X extends Resolved ? … : never`):
 * while TypeScript infers a call's path it reads the input against every path of the method at
 * once, and parts intersected across all of them made a union of their product (each part's
 * variants times the others'), "too complex to represent" for a contract of a few hundred
 * operations. Per operation, it is one input for each.
 */

export type CallInput<X extends Resolved, Provided extends string = never> = X extends Resolved
  ? ParamsPart<X> &
      QueryPart<X['operation']> &
      HeadersPart<X, Provided> &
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
  ? ParamsPart<X> & QueryPart<X['operation']>
  : never;

/** The link's input, left out when nothing in it is required. */
export type HrefArgs<X extends Resolved> = X extends Resolved
  ? Empty extends HrefInput<X>
    ? [input?: HrefInput<X>]
    : [input: HrefInput<X>]
  : never;

/* A result */

export type Success<R> = {
  [S in keyof R]: Is2xx<S> extends true
    ? { readonly ok: true; readonly status: S; readonly data: BodyOut<R[S]> }
    : never;
}[keyof R];

/** A status the contract declares for an error, its body read by that status's schema or type. */
export type Refused<R> = {
  [S in keyof R]: Is2xx<S> extends true
    ? never
    : {
        readonly ok: false;
        readonly kind: 'refused';
        readonly status: S;
        readonly error: BodyOut<R[S]>;
        /** The id the server gave the request (`x-request-id`): what finds its log line. */
        readonly requestId?: string;
      };
}[keyof R];

/**
 * The error body a client's `fallback` gives a failure the server sent none for: `E`, or
 * nothing when the client has no `fallback` (`never`).
 */
type Filled<E, Otherwise = Empty> = [E] extends [never] ? Otherwise : { readonly error: E };

/**
 * A response the contract doesn't describe: a status it doesn't declare, or an error page that
 * isn't JSON (a proxy's 502). `error` is the parsed body, or its text; on a client with a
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

/**
 * A call that failed. `E` is the error body of a client with a `fallback`: then every failure
 * carries one, the server's or the one `fallback` made.
 */
export type Failure<R = Responses, E = never> =
  | Refused<R>
  | Unexpected<E>
  | NetworkFailure<E>
  | Invalid<E>;

/** A failure the server sent no error body of the contract for: what a client's `fallback` takes. */
export type Unanswered = Unexpected | NetworkFailure | Invalid;

/** The outcome of a call, plain data: a Server Action returns it as it is. */
export type Result<X extends Resolved, E = never> =
  | Success<X['responses']>
  | Failure<X['responses'], E>;

/* A handler */

type Output<S, Otherwise> = S extends Schema ? OutputOf<S> : Otherwise;

type MergedOutput<A, B> = [A, B] extends [undefined, undefined]
  ? undefined
  : Output<A, Empty> & Output<B, Empty>;

/** The params a handler gets without an operation's schema: the contract's by name, else strings. */
type NamedOutput<Names extends string, P> = {
  readonly [K in Names]: K extends keyof P ? OutputOf<P[K]> : string;
};

/** What a handler gets once the request passed: each part's schema output. */
export interface RequestOf<X extends Resolved> {
  readonly params: Output<
    X['operation']['params'],
    NamedOutput<PathNames<X['operation']['path']>, X['contractParams']>
  >;
  readonly query: Output<X['operation']['query'], undefined>;
  readonly headers: MergedOutput<X['contractHeaders'], X['operation']['headers']>;
  readonly body: X['operation']['body'] extends FormBody
    ? unknown
    : Output<X['operation']['body'], undefined>;
}

/** What a handler answers: a declared status and its body. */
export type ResponseOf<X extends Resolved> = {
  [S in keyof X['responses']]: { readonly status: S; readonly body: BodyIn<X['responses'][S]> };
}[keyof X['responses']];

/** The contract's operations, for a function that takes any contract. */
export type AnyContract = Contract<Group, Responses, Schema | undefined, ParamSchemas>;
