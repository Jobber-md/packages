import type { Entry, HttpMethod } from '../contract/contract.js';
import { entryAt } from '../contract/entries.js';
import { check, isSchema } from '../contract/schema.js';
import type { AnyApi } from '../contract/types.js';
import { parseSetCookie } from './cookies.js';
import type { ClientCookies } from './cookies.js';
import type { Failure, Invalid, Unanswered } from './types.js';
import { fillPath, joinUrl, queryString } from './url.js';

/*
 * A request sent, a call's or a subscription's: what it is made with, its headers and cookies, its
 * check on a client that checks, and the network's failure.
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
  readonly cookies?: ClientCookies | undefined;
  readonly onResponse?: ((response: Response) => void | Promise<void>) | undefined;
  readonly onFailure?: ((failure: Failure) => void | Promise<void>) | undefined;
}

export type Handlers = Readonly<Record<string, ((data: unknown) => void) | undefined>>;

/** A call's input before the contract's types are put on it. */
export interface LooseInput {
  readonly params?: object | undefined;
  readonly query?: object | undefined;
  readonly headers?: object | undefined;
  readonly body?: unknown;
  readonly signal?: AbortSignal | undefined;
  readonly init?: RequestInit | undefined;
  readonly events?: Handlers | undefined;
}

export type Sent =
  | { readonly response: Response; readonly entry: Entry | undefined }
  | { readonly failure: Failure };

/**
 * The request sent: checked first on a client that checks, then given to `fetch`, then its
 * response to `onResponse`. A network error is a failure; anything else that stops it (an abort,
 * a framework ending a render, what `headers`, `cookies` or `onResponse` throws) is rethrown as
 * it is.
 */
export async function send(
  settings: CallSettings,
  method: HttpMethod,
  path: string,
  input: LooseInput,
  accept: string,
): Promise<Sent> {
  const entry = settings.validate && entryAt(settings.validate, method, path);
  const headers = await joinHeaders(settings.headers, settings.cookies, input.headers);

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

  let response: Response;

  try {
    response = await (settings.fetch ?? globalThis.fetch)(url, {
      ...settings.init,
      ...input.init,
      method,
      headers,
      ...(body !== undefined && { body }),
      ...(input.signal && { signal: input.signal }),
    });
  } catch (error) {
    return { failure: networkFailure(error, input.signal) };
  }

  // Outside the `try`: the hooks' own TypeError is a bug of the app, not the network's.
  await handBack(settings.cookies, response);
  await settings.onResponse?.(response);

  return { response, entry };
}

/**
 * The headers of a call over the client's own and its cookies: a call's value wins, `undefined`
 * isn't sent.
 */
async function joinHeaders(
  own: (() => HeadersInit | Promise<HeadersInit>) | undefined,
  cookies: ClientCookies | undefined,
  call: object | undefined,
): Promise<Headers> {
  const headers = new Headers(await own?.());
  const cookie = await cookies?.get?.();

  if (cookie) {
    headers.set('cookie', cookie);
  }

  for (const [name, value] of Object.entries(call ?? {})) {
    if (value !== undefined && value !== null) {
      headers.set(name, String(value));
    }
  }

  return headers;
}

/** Headers as a plain object with lowercase names, as a schema checks them. */
function headerObject(headers: Headers): Record<string, string> {
  return Object.fromEntries(headers.entries());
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

/** Each cookie the response sets, in order, to the client's `cookies.set`. */
async function handBack(cookies: ClientCookies | undefined, response: Response): Promise<void> {
  if (!cookies?.set) {
    return;
  }

  for (const line of response.headers.getSetCookie()) {
    const cookie = parseSetCookie(line);

    if (cookie) {
      await cookies.set(cookie);
    }
  }
}

/**
 * Fetch's network error, a TypeError, as a failure. Anything else stopped the request (an
 * AbortError from a signal, a framework ending a render) and is rethrown as itself.
 */
export function networkFailure(error: unknown, signal: AbortSignal | undefined): Failure {
  if (!(error instanceof TypeError) || signal?.aborted) {
    throw error;
  }

  return { ok: false, kind: 'network', message: error.message };
}
