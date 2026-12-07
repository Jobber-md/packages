import { answer, send, settle } from './call.js';
import type { AnySuccess, LooseInput } from './call.js';
import type { HttpMethod } from './contract.js';
import { fillPath, joinUrl, queryString } from './http.js';
import type {
  AnyContract,
  At,
  CallArgs,
  ErrorOf,
  Failure,
  HrefArgs,
  PathsOf,
  Result,
  Unanswered,
} from './types.js';

/*
 * The client of a contract, `@jobber-space/api-contract/client`:
 *
 *   const http = createClient<typeof api>({ baseUrl: '/api' });
 *   const result = await http.post('/flows/:flow/publish', { params: { flow }, body });
 *
 *   if (!result.ok) return show(result);
 *   result.data;
 *
 * The contract is a type here: what runs is the address written in the call, so a page carries
 * none of the contract's schemas. A client given the contract itself (`validate`) checks the
 * request before it goes and the response when it comes.
 *
 * A call never throws for what the API answers or for a network that fails: it gives a result,
 * plain data a Server Action returns as it is. `unwrap` turns it into a throw where code expects
 * one (a query function). A call stopped by its own `signal` rejects with what `fetch` threw.
 */

export interface ClientOptions<C extends AnyContract> {
  /** The API's root: `/api`, or `http://localhost:4000/api` on a server. */
  readonly baseUrl: string;
  /**
   * Headers for every request, asked per call: the language, a tenant, the session's cookie on a
   * server. A call's own headers win over them.
   */
  readonly headers?: () => HeadersInit | Promise<HeadersInit>;
  /** Merged into every request's `fetch` options, e.g. `{ cache: 'no-store' }`. */
  readonly init?: RequestInit;
  /** Defaults to the global `fetch`; tests pass their own. */
  readonly fetch?: typeof fetch;
  /**
   * The contract, to check by it: each part of a request before it goes, each response by its
   * status's schema. Without it nothing of the contract runs, and nothing of it is bundled.
   */
  readonly validate?: C;
  /** The header the server names a request by. Defaults to `x-request-id`. */
  readonly requestIdHeader?: string;
  /**
   * The error body of a failure the server sent none of the contract's for: no response, a
   * status the contract doesn't declare, a proxy's page, a part a checking client refused. With
   * it every failure carries an `error` of the contract's `commonResponses`, the server's or
   * this one, so a page reads one shape: `result.error.code`.
   */
  readonly fallback?: Fallback<C>;
  /** Every response, before its result: a session's `Set-Cookie` passed on, say. */
  readonly onResponse?: (response: Response) => void | Promise<void>;
  /**
   * Every failure, before it is given, with the `fallback`'s error body: what it throws (a
   * redirect on 401) replaces the result.
   */
  readonly onFailure?: (failure: Failure) => void | Promise<void>;
}

/** The error body of the contract `C` for a failure the server sent none for. */
export type Fallback<C extends AnyContract> = (
  failure: Unanswered,
) => ErrorOf<C> | Promise<ErrorOf<C>>;

type Call<C extends AnyContract, M extends HttpMethod, Provided extends string, E> = <
  Path extends PathsOf<C, M>,
>(
  path: Path,
  ...input: CallArgs<At<C, M, Path>, Provided>
) => Promise<Result<At<C, M, Path>, E>>;

/** The address of a GET of the contract `C`, for a link: a file to download, an image. */
export type Href<C extends AnyContract> = <Path extends PathsOf<C, 'GET'>>(
  path: Path,
  ...input: HrefArgs<At<C, 'GET', Path>>
) => string;

/**
 * A client of the contract `C`. `E` is the error body every failure carries, the contract's,
 * when the client has a `fallback`; `never` otherwise.
 */
export interface Client<C extends AnyContract, Provided extends string = never, E = never> {
  readonly get: Call<C, 'GET', Provided, E>;
  readonly post: Call<C, 'POST', Provided, E>;
  readonly put: Call<C, 'PUT', Provided, E>;
  readonly patch: Call<C, 'PATCH', Provided, E>;
  readonly delete: Call<C, 'DELETE', Provided, E>;
  /** The address of a GET under the client's base, for a link: a file to download, an image. */
  readonly href: Href<C>;
}

/**
 * A client of the contract `C`. `Provided` names the headers its `headers()` gives, which calls
 * may then leave out: `createClient<typeof api, 'x-language'>({ headers: … })`. With a
 * `fallback`, every failure carries the contract's error body.
 */
export function createClient<C extends AnyContract, Provided extends string = never>(
  options: ClientOptions<C> & { readonly fallback: Fallback<C> },
): Client<C, Provided, ErrorOf<C>>;

export function createClient<C extends AnyContract, Provided extends string = never>(
  options: ClientOptions<C>,
): Client<C, Provided>;

export function createClient<C extends AnyContract, Provided extends string = never>(
  options: ClientOptions<C>,
): Client<C, Provided> {
  const settings = options as Parameters<typeof send>[0];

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
    href: createHref<C>(options.baseUrl),
  } as unknown as Client<C, Provided>;
}

/**
 * The address of a GET of the contract, for a link, without a client: a page that only links to
 * a file carries no more than this. `createHref<typeof api>('/api')('/flows/:flow/recording',
 * { params: { flow } })`.
 */
export function createHref<C extends AnyContract>(baseUrl = ''): Href<C> {
  const href = (path: string, input: { params?: object; query?: object } = {}) =>
    joinUrl(baseUrl, fillPath(path, input.params), queryString(input.query));

  return href as unknown as Href<C>;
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
