import { bodyKind, codesOf } from './contract.js';
import type { Entry, HttpMethod } from './contract.js';
import { fillPath, headerObject, joinHeaders, joinUrl, queryString } from './http.js';
import { check, isSchema } from './schema.js';
import type { Issue } from './schema.js';
import type { AnyApi, Failure, Invalid, Unanswered } from './types.js';

/*
 * What the client and the stream's calls share: a request sent, its answer read as a result, a
 * failure given its error body. Internal: the entries export the functions built on it.
 */

/** What every call of a client is made with. */
export interface CallSettings {
  readonly baseUrl: string;
  readonly headers?: (() => HeadersInit | Promise<HeadersInit>) | undefined;
  readonly init?: RequestInit | undefined;
  readonly fetch?: typeof fetch | undefined;
  readonly validate?: AnyApi | undefined;
  readonly requestIdHeader?: string | undefined;
  readonly fallback?: ((failure: Unanswered) => unknown) | undefined;
  readonly onResponse?: ((response: Response) => void | Promise<void>) | undefined;
  readonly onFailure?: ((failure: Failure) => void | Promise<void>) | undefined;
}

/** A call's input before the contract's types are put on it. */
export interface LooseInput {
  readonly params?: object;
  readonly query?: object;
  readonly headers?: object;
  readonly body?: unknown;
  readonly signal?: AbortSignal;
  readonly init?: RequestInit;
}

/*
 * A success of any status and body, before the client is cast to the contract's types.
 * `Success<never>` would be `never` itself: it maps over the statuses of `never`.
 */
export type AnySuccess = { readonly ok: true; readonly status: number; readonly data: unknown };

export type Sent =
  | { readonly response: Response; readonly entry: Entry | undefined }
  | { readonly failure: Failure };

/**
 * The request sent: checked first on a client that checks, then given to `fetch`. A network
 * error is a failure; anything else that stops it (an abort, a framework ending a render) is
 * rethrown as it is.
 */
export async function send(
  settings: CallSettings,
  method: HttpMethod,
  path: string,
  input: LooseInput,
  accept: string,
): Promise<Sent> {
  const entry = settings.validate && entryAt(settings.validate, method, path);
  const headers = await joinHeaders(settings.headers, input.headers);

  if (entry) {
    const invalid = await checkRequest(entry, input, headers);

    if (invalid) {
      return { failure: invalid };
    }
  }

  const url = joinUrl(settings.baseUrl, fillPath(path, input.params), queryString(input.query));
  let body: BodyInit | undefined;

  if (!headers.has('accept')) {
    headers.set('accept', accept);
  }

  if (input.body instanceof FormData) {
    body = input.body;
  } else if (input.body !== undefined) {
    body = JSON.stringify(input.body);
    headers.set('content-type', 'application/json');
  }

  try {
    const response = await (settings.fetch ?? globalThis.fetch)(url, {
      ...settings.init,
      ...input.init,
      method,
      headers,
      ...(body !== undefined && { body }),
      ...(input.signal && { signal: input.signal }),
    });

    await settings.onResponse?.(response);

    return { response, entry };
  } catch (error) {
    // Only a TypeError is fetch's network error. Anything else stopped the request (an
    // AbortError from a signal, a framework ending a render) and goes on as itself.
    if (!(error instanceof TypeError) || input.signal?.aborted) {
      throw error;
    }

    return { failure: { ok: false, kind: 'network', message: error.message } };
  }
}

/**
 * The answer as a result: by the operation's responses on a client that checks, else a success
 * for a 2xx, a JSON error as refused and anything else as unexpected.
 */
export async function answer(
  settings: CallSettings,
  response: Response,
  entry: Entry | undefined,
): Promise<AnySuccess | Failure> {
  const read = await readBody(response);
  const requestId = response.headers.get(settings.requestIdHeader ?? 'x-request-id') ?? undefined;
  const marks = requestId === undefined ? {} : { requestId };

  if (entry) {
    return byContract(entry, response.status, read, marks);
  }

  if (response.ok) {
    return { ok: true, status: response.status, data: read.data };
  }

  // Without the contract the statuses it declares aren't known here. A server that checks its
  // responses answers only those, so a JSON error is one of them; an error that isn't JSON came
  // from something else on the way (a proxy's page).
  return read.json
    ? ({
        ok: false,
        kind: 'refused',
        status: response.status,
        error: read.data,
        ...marks,
      } as unknown as Failure)
    : { ok: false, kind: 'unexpected', status: response.status, error: read.data, ...marks };
}

/**
 * A failure as it is given: one the server sent no error body for gets the `fallback`'s, then
 * `onFailure` sees it. What either throws replaces the result.
 */
export async function settle(settings: CallSettings, failure: Failure): Promise<Failure> {
  const given =
    settings.fallback && failure.kind !== 'refused'
      ? ({ ...failure, error: await settings.fallback(failure) } as Failure)
      : failure;

  await settings.onFailure?.(given);

  return given;
}

export function entryAt(api: AnyApi, method: HttpMethod, path: string): Entry {
  const entry = api.operations[`${method} ${path}`];

  if (!entry) {
    throw new TypeError(`${method} ${path} isn't an operation of the contracts`);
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
    ['headers', entry.headers, headerObject(headers)],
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
): Promise<AnySuccess | Failure> {
  const declared = entry.response[status];
  const ok = status >= 200 && status < 300;

  if (declared === undefined) {
    return { ok: false, kind: 'unexpected', status, error: read.data, ...marks };
  }

  let data = read.data;

  if (read.broken) {
    return { ok: false, kind: 'invalid', part: 'response', status, issues: [read.broken] };
  }

  if (codesOf(declared).length > 0) {
    // An error the operation declares: its body is the error body, with a code and a text.
    const body = read.data as { code?: unknown; text?: unknown } | undefined;

    if (typeof body?.code !== 'string' || typeof body.text !== 'string') {
      return { ok: false, kind: 'unexpected', status, error: read.data, ...marks };
    }

    return { ok: false, kind: 'refused', status, error: body, ...marks } as unknown as Failure;
  }

  if (isSchema(declared)) {
    const checked = await check(declared, read.data);

    if (!checked.ok) {
      return { ok: false, kind: 'invalid', part: 'response', status, issues: checked.issues };
    }

    data = checked.value;
  } else if (bodyKind(declared) === null) {
    data = undefined;
  }

  if (ok) {
    return { ok: true, status, data };
  }

  return { ok: false, kind: 'refused', status, error: data, ...marks } as unknown as Failure;
}
