import { bodyKind } from './contract.js';
import type { Entry, HttpMethod } from './contract.js';
import { fillPath, headerObject, joinHeaders, joinUrl, queryString } from './http.js';
import { check, isSchema } from './schema.js';
import type { Issue } from './schema.js';
import type { AnyContract, At, CallArgs, Failure, Invalid, PathsOf, Result } from './types.js';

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
  /** Every response, before its result: a session's `Set-Cookie` passed on, say. */
  readonly onResponse?: (response: Response) => void | Promise<void>;
  /** Every failure, before it is given: what it throws (a redirect on 401) replaces the result. */
  readonly onFailure?: (failure: Failure) => void | Promise<void>;
}

type Call<C extends AnyContract, M extends HttpMethod, Provided extends string> = <
  Path extends PathsOf<C, M>,
>(
  path: Path,
  ...input: CallArgs<At<C, M, Path>, Provided>
) => Promise<Result<At<C, M, Path>>>;

export interface Client<C extends AnyContract, Provided extends string = never> {
  readonly get: Call<C, 'GET', Provided>;
  readonly post: Call<C, 'POST', Provided>;
  readonly put: Call<C, 'PUT', Provided>;
  readonly patch: Call<C, 'PATCH', Provided>;
  readonly delete: Call<C, 'DELETE', Provided>;
  /** The address of a GET, for a link: a file to download, an image. */
  readonly href: <Path extends PathsOf<C, 'GET'>>(
    path: Path,
    ...input: CallArgs<At<C, 'GET', Path>, Provided>
  ) => string;
}

interface LooseInput {
  readonly params?: object;
  readonly query?: object;
  readonly headers?: object;
  readonly body?: unknown;
  readonly signal?: AbortSignal;
  readonly init?: RequestInit;
}

/**
 * A client of the contract `C`. `Provided` names the headers its `headers()` gives, which calls
 * may then leave out: `createClient<typeof api, 'x-language'>({ headers: … })`.
 */
export function createClient<C extends AnyContract, Provided extends string = never>(
  options: ClientOptions<C>,
): Client<C, Provided> {
  const fetchImpl = options.fetch ?? globalThis.fetch;
  const requestIdHeader = options.requestIdHeader ?? 'x-request-id';

  const failed = async <F extends Failure>(failure: F): Promise<F> => {
    await options.onFailure?.(failure);

    return failure;
  };

  const call =
    (method: HttpMethod) =>
    async (path: string, input: LooseInput = {}): Promise<AnySuccess | Failure> => {
      const entry = options.validate && entryAt(options.validate, method, path);
      const headers = await joinHeaders(options.headers, input.headers);

      if (entry) {
        const invalid = await checkRequest(entry, input, headers);

        if (invalid) {
          return failed(invalid);
        }
      }

      const url = joinUrl(options.baseUrl, fillPath(path, input.params), queryString(input.query));
      let body: BodyInit | undefined;

      if (!headers.has('accept')) {
        headers.set('accept', 'application/json');
      }

      if (input.body instanceof FormData) {
        body = input.body;
      } else if (input.body !== undefined) {
        body = JSON.stringify(input.body);
        headers.set('content-type', 'application/json');
      }

      let response: Response;

      try {
        response = await fetchImpl(url, {
          ...options.init,
          ...input.init,
          method,
          headers,
          ...(body !== undefined && { body }),
          ...(input.signal && { signal: input.signal }),
        });
      } catch (error) {
        // Only a TypeError is fetch's network error. Anything else stopped the request (an
        // AbortError from a signal, a framework ending a render) and goes on as itself.
        if (!(error instanceof TypeError) || input.signal?.aborted) {
          throw error;
        }

        return failed({ ok: false, kind: 'network', message: error.message });
      }

      await options.onResponse?.(response);

      const read = await readBody(response);
      const requestId = response.headers.get(requestIdHeader) ?? undefined;
      const marks = requestId === undefined ? {} : { requestId };

      if (entry) {
        return byContract(entry, response.status, read, marks, failed);
      }

      if (response.ok) {
        return { ok: true, status: response.status, data: read.data } as AnySuccess;
      }

      // Without the contract the statuses it declares aren't known here. A server that checks
      // its responses answers only those, so a JSON error is one of them; an error that isn't
      // JSON came from something else on the way (a proxy's page).
      return failed(
        read.json
          ? ({
              ok: false,
              kind: 'refused',
              status: response.status,
              error: read.data,
              ...marks,
            } as unknown as Failure)
          : { ok: false, kind: 'unexpected', status: response.status, error: read.data, ...marks },
      );
    };

  const href = (path: string, input: LooseInput = {}) =>
    joinUrl(options.baseUrl, fillPath(path, input.params), queryString(input.query));

  return {
    get: call('GET'),
    post: call('POST'),
    put: call('PUT'),
    patch: call('PATCH'),
    delete: call('DELETE'),
    href,
  } as unknown as Client<C, Provided>;
}

/*
 * A success of any status and body, before the client is cast to the contract's types.
 * `Success<never>` would be `never` itself: it maps over the statuses of `never`.
 */
type AnySuccess = { readonly ok: true; readonly status: number; readonly data: unknown };

function entryAt(contract: AnyContract, method: HttpMethod, path: string): Entry {
  const entry = contract.operations[`${method} ${path}`];

  if (!entry) {
    throw new TypeError(`${method} ${path} isn't an operation of the contract`);
  }

  return entry;
}

async function checkRequest(
  entry: Entry,
  input: LooseInput,
  headers: Headers,
): Promise<Invalid | undefined> {
  const parts: [Invalid['part'], unknown, unknown][] = [
    ['params', entry.params, input.params ?? {}],
    ['query', entry.query, input.query ?? {}],
    ...entry.headers.map((schema): [Invalid['part'], unknown, unknown] => [
      'headers',
      schema,
      headerObject(headers),
    ]),
    ['body', entry.body, input.body],
  ];

  for (const [part, schema, value] of parts) {
    if (isSchema(schema)) {
      const checked = await check(schema, value);

      if (!checked.ok) {
        return { ok: false, kind: 'invalid', part, issues: checked.issues };
      }
    }
  }

  return undefined;
}

interface Read {
  readonly data: unknown;
  /** The body parsed as JSON. */
  readonly json: boolean;
  /** A JSON body that didn't parse. */
  readonly broken?: Issue;
}

/**
 * The body: JSON parsed, a success that isn't JSON as a `Blob` (a file), an error that isn't as
 * its text; nothing, 204 and an empty body as `undefined`.
 */
async function readBody(response: Response): Promise<Read> {
  if (response.status === 204 || response.status === 205 || response.status === 304) {
    return { data: undefined, json: false };
  }

  const type = response.headers.get('content-type') ?? '';

  if (/\bjson\b/i.test(type)) {
    const text = await response.text();

    if (text === '') {
      return { data: undefined, json: false };
    }

    try {
      return { data: JSON.parse(text) as unknown, json: true };
    } catch (error) {
      return { data: text, json: false, broken: { message: String(error), path: [] } };
    }
  }

  if (response.ok) {
    const blob = await response.blob();

    return { data: blob.size === 0 ? undefined : blob, json: false };
  }

  const text = await response.text();

  return { data: text === '' ? undefined : text, json: false };
}

/** A response read by the operation's responses: its status declared, its body checked. */
async function byContract(
  entry: Entry,
  status: number,
  read: Read,
  marks: { requestId?: string },
  failed: <F extends Failure>(failure: F) => Promise<F>,
): Promise<AnySuccess | Failure> {
  const declared = entry.responses[status];
  const ok = status >= 200 && status < 300;

  if (declared === undefined) {
    return failed({ ok: false, kind: 'unexpected', status, error: read.data, ...marks });
  }

  let data = read.data;

  if (read.broken) {
    return failed({ ok: false, kind: 'invalid', part: 'response', status, issues: [read.broken] });
  }

  if (isSchema(declared)) {
    const checked = await check(declared, read.data);

    if (!checked.ok) {
      return failed({
        ok: false,
        kind: 'invalid',
        part: 'response',
        status,
        issues: checked.issues,
      });
    }

    data = checked.value;
  } else if (bodyKind(declared) === 'none') {
    data = undefined;
  }

  if (ok) {
    return { ok: true, status, data } as AnySuccess;
  }

  return failed({
    ok: false,
    kind: 'refused',
    status,
    error: data,
    ...marks,
  } as unknown as Failure);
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

export type { Failure, Invalid, NetworkFailure, Refused, Result, Unexpected } from './types.js';
