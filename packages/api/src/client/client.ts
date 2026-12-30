import type { HttpMethod, Problem } from '../contract/contract.js';
import type { Args, AnyApi, At, OperationsOf, PathsOf } from '../contract/types.js';
import { EVENT_STREAM, isEventStream } from '../sse.js';
import { answer, settle } from './answer.js';
import type { AnySuccess } from './answer.js';
import type { ClientCookies } from './cookies.js';
import { eventSchemas, readEvents } from './events.js';
import { send } from './send.js';
import type { CallSettings, LooseInput } from './send.js';
import type { CallInput, Failure, HrefInput, Outcome, Unanswered } from './types.js';
import { fillPath, joinUrl, queryString } from './url.js';

export interface ClientOptions<A extends AnyApi = AnyApi> {
  /** The API's root: `/api`, or `http://localhost:4000/api` on a server. */
  readonly baseUrl: string;
  /** Headers for every request, asked per call: the language. A call's own headers win over them. */
  readonly headers?: () => HeadersInit | Promise<HeadersInit>;
  /** Merged into every request's `fetch` options, e.g. `{ cache: 'no-store' }`. */
  readonly init?: RequestInit;
  /** Defaults to the global `fetch`; tests pass their own. */
  readonly fetch?: typeof fetch;
  /**
   * The API, to check each part of a request before it goes and each response by its status's
   * schema; `undefined` checks nothing, so `dev ? api : undefined` checks only in development.
   * Only a checking client carries the contracts and their schemas: a page that doesn't check
   * names the API by its type alone.
   */
  readonly validate?: A | undefined;
  /** The header the server names a request by. Defaults to `x-request-id`. */
  readonly requestIdHeader?: string;
  /**
   * The problem of a failure the server sent none for: no response, a status the operation
   * doesn't declare, a proxy's page, a part a checking client refused. With it every failure
   * carries an `error`, the server's or this one, so a page reads one shape: `result.error.detail`.
   */
  readonly fallback?: Fallback;
  /**
   * The cookies of a page a server renders: sent with every call, and each one a response sets
   * handed back for the page's answer. A browser keeps its own, and needs none.
   */
  readonly cookies?: ClientCookies;
  /** Every response, before its result. What it throws is the call's to throw. */
  readonly onResponse?: (response: Response) => void | Promise<void>;
  /**
   * Every failure, before it is given, with the `fallback`'s problem: what it throws (a
   * redirect on 401) replaces the result.
   */
  readonly onFailure?: (failure: Failure) => void | Promise<void>;
  /**
   * `true`: every call gives the data of a success and throws an `ApiError` for a failure,
   * after `onFailure`: a query function, a route's loader. Without it a call gives a result,
   * whose failure the types know to its codes, and which a Server Action returns. A client that
   * should do both is two clients of the same options.
   */
  readonly throw?: boolean;
}

/**
 * The problem of a failure the server sent none for. What it returns is the problem every
 * failure of the client carries: a `Problem<AppCode>` gives each its app's codes.
 */
export type Fallback<P extends Problem = Problem> = (failure: Unanswered) => P | Promise<P>;

type Call<A extends AnyApi, M extends HttpMethod, E, T extends boolean> = <
  const Path extends PathsOf<OperationsOf<A>, M>,
>(
  path: Path,
  ...input: NoInfer<Args<CallInput<At<A, M, Path>>>>
) => Promise<Outcome<At<A, M, Path>, E, T>>;

/** The address of a GET of the API `A`, for a link: a file to download, an image. */
export type Href<A extends AnyApi> = <const Path extends PathsOf<OperationsOf<A>, 'GET'>>(
  path: Path,
  ...input: NoInfer<Args<HrefInput<At<A, 'GET', Path>>>>
) => string;

/**
 * A client of the API `A`. `E` is the problem every failure carries when the client has a
 * `fallback`, `never` otherwise; `T`, whether its calls throw.
 */
export interface Client<A extends AnyApi, E = never, T extends boolean = false> {
  readonly get: Call<A, 'GET', E, T>;
  readonly post: Call<A, 'POST', E, T>;
  readonly put: Call<A, 'PUT', E, T>;
  readonly patch: Call<A, 'PATCH', E, T>;
  readonly delete: Call<A, 'DELETE', E, T>;
  /** The address of a GET under the client's base, for a link: a file to download, an image. */
  readonly href: Href<A>;
}

/**
 * The client its options make: on every failure the problem its `fallback` returns, data with
 * `throw`.
 */
export type ClientOf<A extends AnyApi, O extends ClientOptions<A>> = Client<
  A,
  O extends { readonly fallback: (failure: never) => infer P } ? Awaited<P> : never,
  O extends { readonly throw: infer T extends boolean } ? T : false
>;

/**
 * A client of the API `A`, named by its type: `defineClient<typeof api>()({ baseUrl: '/api' })`.
 * The API itself is only a checking client's (`validate: api`), so a page that doesn't check
 * carries no contract and no schema. With a `fallback`, every failure carries a problem; with
 * `throw: true`, its calls give a success's data and throw for a failure. The types read both
 * from the options as written: a `throw` known only at run time (a `boolean`) gives either.
 */
export function defineClient<A extends AnyApi = never>(): <const O extends ClientOptions<A>>(
  options: O,
) => ClientOf<A, O> {
  return (options) => makeClient(options);
}

function makeClient<A extends AnyApi, O extends ClientOptions<A>>(options: O): ClientOf<A, O> {
  const settings: CallSettings = options;

  const call =
    (method: HttpMethod) =>
    async (path: string, input: LooseInput = {}) => {
      const result = await outcome(method, path, input);

      if (!options.throw) {
        return result;
      }

      if (!result.ok) {
        throw new ApiError(result);
      }

      return result.data;
    };

  const outcome = async (
    method: HttpMethod,
    path: string,
    input: LooseInput,
  ): Promise<AnySuccess | Failure> => {
    // A stream's events go to their handlers; a checking client knows their schemas first.
    const schemas = input.events && eventSchemas(settings.validate, method, path);
    const sent = await send(
      settings,
      method,
      path,
      input,
      `${input.events ? EVENT_STREAM : 'application/json'}, application/problem+json`,
    );

    if ('failure' in sent) {
      return settle(settings, sent.failure);
    }

    const { response } = sent;

    // A refusal, or an answer that isn't a stream, is read as any call's.
    if (input.events && hasBody(response) && isEventStream(response.headers.get('content-type'))) {
      return readEvents(settings, response, schemas, input.events, input.signal);
    }

    const result = await answer(settings, response, sent.entry, input.signal);

    return result.ok ? result : settle(settings, result);
  };

  const client = {
    get: call('GET'),
    post: call('POST'),
    put: call('PUT'),
    patch: call('PATCH'),
    delete: call('DELETE'),
    href: createHref<A>(options.baseUrl),
  };

  clients.set(client, settings);

  return client as unknown as ClientOf<A, O>;
}

const hasBody = (
  response: Response,
): response is Response & { readonly body: ReadableStream<Uint8Array> } =>
  response.ok && response.body !== null;

/** Each client's settings, for what is built on a client: a subscription. */
const clients = new WeakMap<object, CallSettings>();

/** The settings a client was made with; a programming error for anything else. */
export function settingsOf(client: object): CallSettings {
  const settings = clients.get(client);

  if (!settings) {
    throw new TypeError('Not a client of defineClient');
  }

  return settings;
}

/**
 * The address of a GET of the API, for a link, without a client: a page that only links to a
 * file carries no more than this. `createHref<typeof api>('/api')('/flows/:flow/recording',
 * { params: { flow } })`.
 */
export function createHref<A extends AnyApi>(baseUrl = ''): Href<A> {
  const href = (path: string, input: { params?: object; query?: object } = {}) =>
    joinUrl(baseUrl, fillPath(path, input.params), queryString(input.query));

  return href as unknown as Href<A>;
}

/** A failed call as an error: what a client with `throw` throws, its failure in `failure`. */
export class ApiError extends Error {
  readonly failure: Failure;

  constructor(failure: Failure) {
    super(describe(failure));
    this.name = 'ApiError';
    this.failure = failure;
  }
}

function describe(failure: Failure): string {
  switch (failure.kind) {
    case 'network': {
      return `The API wasn't reached: ${failure.message}`;
    }

    case 'invalid': {
      const first = failure.issues[0];
      const where = first?.path.length ? ` at ${first.path.join('.')}` : '';

      return `The ${failure.part} is not what the contract says${where}: ${first?.message ?? ''}`;
    }

    default: {
      return `The API answered ${String(failure.status)}`;
    }
  }
}
