import type { Entry } from '../contract/contract.js';
import type { Limit, RateLimiter, RateRule } from './limits.js';
import { ServerRefusal } from './response.js';

/*
 * Macros: what an operation's `meta` asks of it, run around its context and handler by the key
 * it is said under. `meta: { timeoutMs: 5000 }` and `macros: { timeoutMs: timeout() }` answer
 * an operation that takes longer with a 504; an operation that doesn't say it runs without.
 */

/** What a macro gets beside its value: the request, its operation, the answer's headers, the rest. */
export interface MacroInput {
  readonly request: Request;
  readonly entry: Entry;
  /** The answer's headers, the handler's `responseHeaders`: what a macro sets, the handler may change. */
  readonly headers: Headers;
  /**
   * The request's JSON body as read, before its schema checks it: within its limit, of a JSON
   * type, none as the app's `emptyBody` says. Read once: the operation reads the same. A body
   * it can't read throws the operation's refusal (413, 415, 400). None for an operation of no
   * JSON body.
   */
  readonly body: () => Promise<unknown>;
  /**
   * The rest of the operation: the macros after it, the context, the handler. It answers, a
   * refusal's problem too; it throws only for what a macro after it throws.
   */
  readonly next: () => Promise<Response>;
}

/**
 * What an operation's `meta` value under a key does: around its context and handler, before any
 * context is built. It answers by calling `next`, or refuses by throwing a `Refusal`.
 */
// A method's parameters are bivariant: a macro of a narrower value fits a key of a wider one.
export type Macro<V> = {
  bivarianceHack(value: V, input: MacroInput): Promise<Response>;
}['bivarianceHack'];

/** A macro per key of the app's `meta`, each run with that key's value where an operation says one. */
export type Macros<M> = { readonly [K in keyof M]?: Macro<Exclude<M[K], undefined>> };

/**
 * `meta: { timeoutMs: 5000 }`: an operation that hasn't answered in time is a 504, with its
 * status's code. The handler goes on, as nothing can stop it from outside: it is the answer that
 * doesn't wait. A stream of events has answered once it starts.
 */
export function timeout(): Macro<number> {
  return async (ms, { next }) => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const late = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new ServerRefusal(504)), ms);
    });

    try {
      return await Promise.race([next(), late]);
    } finally {
      clearTimeout(timer);
    }
  };
}

/**
 * `meta: { cache: 'private, max-age=60' }`: the `Cache-Control` of a success, unless its handler
 * set one. A refusal is never kept.
 */
export function cacheControl(): Macro<string> {
  return async (value, { next }) => {
    const response = await next();

    if (!response.ok || response.headers.has('cache-control')) {
      return response;
    }

    const headers = new Headers(response.headers);

    headers.set('cache-control', value);

    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  };
}

/**
 * A rule of `rateLimit`, by its name: what the caller's address may ask in a window, and what
 * one value of the request may: an email, an account. A request whose value is none (a body
 * without one) is counted by its address alone.
 */
export interface MacroRateRule extends Omit<RateRule, 'key' | 'by'> {
  readonly by?: Limit & {
    readonly value: (
      input: Omit<MacroInput, 'next'>,
    ) => string | undefined | Promise<string | undefined>;
  };
}

export type RateRules = Readonly<Record<string, MacroRateRule>>;

/**
 * `meta: { rateLimit: 'sign-in' }`: the request counted by the rule of that name, before its
 * context: by its caller's address, by a value read of it (`by.value`), or both.
 *
 *   rateLimit(limits, {
 *     'sign-in': {
 *       ip: { limit: 20, ttlMs: 60_000 },
 *       by: { limit: 5, ttlMs: 900_000, value: async ({ body }) => emailOf(await body()) },
 *     },
 *   })
 */
export function rateLimit<const R extends RateRules>(
  limiter: RateLimiter,
  rules: R,
): Macro<keyof R & string> {
  return async (name, input) => {
    const rule = rules[name];

    if (!rule) {
      throw new TypeError(`No rate rule "${name}": the rules are ${Object.keys(rules).join(', ')}`);
    }

    const { by, ...rest }: MacroRateRule = rule;
    const value = by ? await by.value(input) : undefined;
    const counted: RateRule = { ...rest, key: name };

    await limiter.count(
      input.request,
      by && value !== undefined ? { ...counted, by: { ...by, value } } : counted,
    );

    return input.next();
  };
}
