import { answer, send, settle } from './call.js';
import type { AnySuccess, LooseInput } from './call.js';
import type { ErrorBody, HttpMethod } from './contract.js';
import { fillPath, joinUrl, queryString } from './http.js';
import type {
  AnyApi,
  At,
  CallArgs,
  Failure,
  HrefArgs,
  OperationsOf,
  PathsOf,
  Result,
  Unanswered,
} from './types.js';

/*
 * The client of an API, `@jobber-space/api/client`:
 *
 *   const http = defineClient(api, { baseUrl: '/api' });
 *   const result = await http.post('/flows/:flow/publish', { params: { flow }, body });
 *
 *   if (!result.ok) return show(result.error.text);
 *   result.data;
 *
 * A call names its method and full path, as the contract writes it. With `validate` the client
 * checks each part of a request before it goes and each response by its status's schema.
 *
 * A call never throws for what the API answers or for a network that fails: it gives a result,
 * plain data a Server Action returns as it is. `unwrap` turns it into a throw where code expects
 * one (a query function). A call stopped by its own `signal` rejects with what `fetch` threw.
 */

export interface ClientOptions {
  /** The API's root: `/api`, or `http://localhost:4000/api` on a server. */
  readonly baseUrl: string;
  /**
   * Headers for every request, asked per call: the language, the session's cookie on a server.
   * A call's own headers win over them.
   */
  readonly headers?: () => HeadersInit | Promise<HeadersInit>;
  /** Merged into every request's `fetch` options, e.g. `{ cache: 'no-store' }`. */
  readonly init?: RequestInit;
  /** Defaults to the global `fetch`; tests pass their own. */
  readonly fetch?: typeof fetch;
  /** Check each part of a request before it goes, and each response by its status's schema. */
  readonly validate?: boolean;
  /** The header the server names a request by. Defaults to `x-request-id`. */
  readonly requestIdHeader?: string;
  /**
   * The error body of a failure the server sent none for: no response, a status the operation
   * doesn't declare, a proxy's page, a part a checking client refused. With it every failure
   * carries an `error`, the server's or this one, so a page reads one shape: `result.error.text`.
   */
  readonly fallback?: Fallback;
  /** Every response, before its result: a session's `Set-Cookie` passed on, say. */
  readonly onResponse?: (response: Response) => void | Promise<void>;
  /**
   * Every failure, before it is given, with the `fallback`'s error body: what it throws (a
   * redirect on 401) replaces the result.
   */
  readonly onFailure?: (failure: Failure) => void | Promise<void>;
}

/** The error body of a failure the server sent none for. */
export type Fallback = (failure: Unanswered) => ErrorBody | Promise<ErrorBody>;

type Call<A extends AnyApi, M extends HttpMethod, Provided extends string, E> = <
  const Path extends PathsOf<OperationsOf<A>, M>,
>(
  path: Path,
  ...input: NoInfer<CallArgs<At<A, M, Path>, Provided>>
) => Promise<Result<At<A, M, Path>, E>>;

/** The address of a GET of the API `A`, for a link: a file to download, an image. */
export type Href<A extends AnyApi> = <const Path extends PathsOf<OperationsOf<A>, 'GET'>>(
  path: Path,
  ...input: NoInfer<HrefArgs<At<A, 'GET', Path>>>
) => string;

/**
 * A client of the API `A`. `E` is the error body every failure carries when the client has a
 * `fallback`; `never` otherwise.
 */
export interface Client<A extends AnyApi, Provided extends string = never, E = never> {
  readonly get: Call<A, 'GET', Provided, E>;
  readonly post: Call<A, 'POST', Provided, E>;
  readonly put: Call<A, 'PUT', Provided, E>;
  readonly patch: Call<A, 'PATCH', Provided, E>;
  readonly delete: Call<A, 'DELETE', Provided, E>;
  /** The address of a GET under the client's base, for a link: a file to download, an image. */
  readonly href: Href<A>;
}

/**
 * A client of the API. `Provided` names the headers its `headers()` gives, which calls may then
 * leave out: `defineClient<typeof api, 'x-language'>(api, { headers: … })`. With a `fallback`,
 * every failure carries an error body.
 */
export function defineClient<const A extends AnyApi, Provided extends string = never>(
  api: A,
  options: ClientOptions & { readonly fallback: Fallback },
): Client<A, Provided, ErrorBody>;

export function defineClient<const A extends AnyApi, Provided extends string = never>(
  api: A,
  options: ClientOptions,
): Client<A, Provided>;

export function defineClient<const A extends AnyApi, Provided extends string = never>(
  api: A,
  options: ClientOptions,
): Client<A, Provided> {
  const settings = { ...options, validate: options.validate ? api : undefined };

  const call =
    (method: HttpMethod) =>
    async (path: string, input: LooseInput = {}): Promise<AnySuccess | Failure> => {
      const sent = await send(settings, method, path, input, 'application/json');

      if ('failure' in sent) {
        return settle(settings, sent.failure);
      }

      const result = await answer(settings, sent.response, sent.entry);

      return result.ok ? result : settle(settings, result);
    };

  return {
    get: call('GET'),
    post: call('POST'),
    put: call('PUT'),
    patch: call('PATCH'),
    delete: call('DELETE'),
    href: createHref<A>(options.baseUrl),
  } as unknown as Client<A, Provided>;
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

/** A failed call as an error, for code that expects a throw: `.then(unwrap)` in a query function. */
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

/** The data of a success, or an `ApiError` thrown with the failure. */
export function unwrap<R extends { readonly ok: boolean }>(
  result: R,
): R extends { readonly ok: true; readonly data: infer D } ? D : never {
  if (result.ok) {
    return (result as unknown as { data: never }).data;
  }

  throw new ApiError(result as unknown as Failure);
}

export type {
  Failure,
  Invalid,
  NetworkFailure,
  Refused,
  Result,
  Unanswered,
  Unexpected,
} from './types.js';
