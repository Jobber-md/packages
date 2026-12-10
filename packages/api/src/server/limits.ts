import type { BaseInput, ByInput, CheckedInput, MacroAt } from './macros.js';
import { Refusal } from './options.js';
import type { RefusalInit } from './options.js';
import { exchangeOf } from './request.js';

/* How often a caller may ask: a route's limits, counted by the package in the app's store. */

/** A counter's window: how many hits it holds, and when it starts over. */
export interface Window {
  readonly count: number;
  /** In milliseconds since the epoch. */
  readonly resetAt: number;
}

/**
 * Where the counters live: in memory for one process, a database or Redis for several. A hit
 * counts one more in the key's window, or opens a window of `windowMs` if it has none. A store
 * may count otherwise (a window that slides, a bucket of tokens), so long as it says how many
 * hits the key has and when the next one frees. With a
 * `blockMs`, the hit that goes over the limit makes the window end `blockMs` from then, unless it
 * ends later, and the hits until it does count nothing: the caller waits it out whatever it asks
 * meanwhile.
 */
export interface RateStore {
  hit(key: string, limit: Limit): Window | Promise<Window>;
}

/** Counters in memory, for one process: a window gone is swept as others are hit. */
export function memoryStore(): RateStore {
  const windows = new Map<string, Window>();
  let sweptAt = 0;

  return {
    hit(key, { limit, windowMs, blockMs }) {
      const now = Date.now();

      // A sweep at most once a second keeps the map to the windows still open.
      if (now - sweptAt > 1000) {
        sweptAt = now;

        for (const [one, window] of windows) {
          if (window.resetAt <= now) {
            windows.delete(one);
          }
        }
      }

      const open = windows.get(key);

      if (!open || open.resetAt <= now) {
        const window = { count: 1, resetAt: now + windowMs };

        windows.set(key, window);

        return window;
      }

      // Blocked: nothing counts until the block ends.
      if (blockMs !== undefined && open.count > limit) {
        return open;
      }

      const count = open.count + 1;
      const window = {
        count,
        // A block lengthens the wait, never shortens it: a window that ends later still holds.
        resetAt:
          blockMs !== undefined && count > limit
            ? Math.max(open.resetAt, now + blockMs)
            : open.resetAt,
      };

      windows.set(key, window);

      return window;
    },
  };
}

/** What a store counts a key by: how many hits a window of `windowMs` takes. */
export interface Limit {
  readonly limit: number;
  readonly windowMs: number;
  /**
   * Once over the limit, how long the caller is refused, whatever it asks meanwhile, which
   * counts nothing. None: until the window ends, as it would.
   */
  readonly blockMs?: number;
}

/**
 * A limit of a route whose input is `I`: how many requests a window takes, by the caller's
 * address, or by what `key` reads of the input (an email, a caller's id). `limit` may be read of
 * the input too: a caller's own rate.
 */
export interface RateLimit<I> {
  readonly limit: number | ((input: I) => number);
  readonly windowMs: number;
  /** Once over the limit, how long the caller is refused, counting nothing meanwhile. */
  readonly blockMs?: number;
  /** None: by the caller's address, an IPv6 one by its /64. `undefined`: the limit doesn't count the request. */
  readonly key?: (input: I) => string | undefined;
}

/** A route's limits, typed by its input: the value of `rateLimit` at a route. */
export interface RateLimits extends ByInput {
  readonly value: readonly RateLimit<this['input']>[];
}

/** The limit a request went over, the one it waits longest for. */
export interface RateOver {
  readonly limit: number;
  /** In whole seconds from now, as `Retry-After` says it. */
  readonly retryAfter: number;
  /** When the caller may ask again, in milliseconds since the epoch. */
  readonly availableAt: number;
}

export interface RateLimitOptions<I> {
  /** Where the counters live. Defaults to memory, for one process. */
  readonly store?: RateStore;
  /**
   * The 429's code, values, details and fields, by the limit it went over: when the caller may
   * ask again, for a page that counts down. Its status and `Retry-After` stay. Defaults to the
   * operation's only 429 code, and `{ limit, retryAfter }` (seconds) as the values.
   *
   *   refusal: ({ limit, retryAfter, availableAt }) => ({
   *     values: { limit, retryAfter },
   *     details: [{ availableAt: new Date(availableAt).toISOString() }],
   *   }),
   */
  readonly refusal?: (over: RateOver) => Omit<RefusalInit, 'status' | 'headers'>;
  /**
   * Limits every route counts beside its own, unless it says `rateLimit: false`: a caller's
   * whole rate. Their counters are the server's, whichever route counts them. `I` is what their
   * functions read, a part of every route's input: `rateLimit<{ caller?: Caller }>({ every })`.
   */
  readonly every?: readonly RateLimit<I>[];
}

/**
 * `rateLimit: [...]` at a route: each limit counted once the request is checked, before the
 * handler, and a 429 with its `Retry-After` once one is over. Every answer of a request it
 * counted tells the caller where it stands by the limit nearest: `RateLimit-Limit`,
 * `-Remaining`, `-Reset`. A limit's counters are its route's, by its place in the list.
 *
 *   .macro('rateLimit', rateLimit({ store: redisStore }))
 *
 *   .post('/auth/sign-in', {
 *     auth: false,
 *     rateLimit: [
 *       { limit: 200, windowMs: 60_000 },
 *       { limit: 10, windowMs: 900_000, key: ({ body }) => body.email.toLowerCase() },
 *     ],
 *   }, handler)
 */
export function rateLimit<I extends object = BaseInput>(
  options: RateLimitOptions<I> = {},
): {
  readonly default: undefined;
  readonly beforeHandle: (value: RateLimits, input: CheckedInput, at: MacroAt) => Promise<void>;
} {
  const store = options.store ?? memoryStore();
  const every = options.every ?? [];

  const beforeHandle = async (value: RateLimits, input: CheckedInput, at: MacroAt) => {
    // At run time a route's value is its list, as `RateLimits` types it.
    const own = value as unknown as readonly RateLimit<CheckedInput>[];
    const counted = [
      ...every.map((limit, index) => ({ limit, name: `every#${String(index)}` })),
      ...own.map((limit, index) => ({ limit, name: `${at.entry.address}#${String(index)}` })),
    ] as const;

    await countHits(store, options.refusal, at.request, input, counted);
  };

  // With limits for every route, the macro runs at a route that says none: its own list is empty.
  return { default: (every.length > 0 ? [] : undefined) as undefined, beforeHandle };
}

/** Counts a request by each limit, and refuses it once one is over. */
async function countHits(
  store: RateStore,
  refusal: RateLimitOptions<unknown>['refusal'],
  request: Request,
  input: object,
  limits: readonly { readonly limit: RateLimit<never>; readonly name: string }[],
): Promise<void> {
  const hits: { readonly key: string; readonly limit: Limit }[] = [];

  for (const { limit, name } of limits) {
    const read = limit as RateLimit<object>;
    const value = read.key ? read.key(input) : `ip:${addressOf(request)}`;

    if (value === undefined) {
      continue;
    }

    hits.push({
      key: `${name}:${value}`,
      limit: {
        limit: typeof read.limit === 'function' ? read.limit(input) : read.limit,
        windowMs: read.windowMs,
        ...(read.blockMs !== undefined && { blockMs: read.blockMs }),
      },
    });
  }

  const windows = await Promise.all(hits.map(async ({ key, limit }) => store.hit(key, limit)));
  const now = Date.now();

  for (const [index, { limit }] of hits.entries()) {
    standing(request, limit.limit, windows[index]!, now);
  }

  const over = hits.flatMap(({ limit }, index) => {
    const window = windows[index]!;

    return window.count > limit.limit
      ? [
          {
            limit: limit.limit,
            retryAfter: Math.max(1, Math.ceil((window.resetAt - now) / 1000)),
            availableAt: window.resetAt,
          },
        ]
      : [];
  });

  if (over.length === 0) {
    return;
  }

  // The longest wait is the one that lets the request through.
  const longest = over.reduce((a, b) => (b.availableAt > a.availableAt ? b : a));
  const said = refusal?.(longest) ?? {
    values: { limit: longest.limit, retryAfter: longest.retryAfter },
  };

  throw new Refusal({
    ...said,
    status: 429,
    headers: { 'retry-after': String(longest.retryAfter) },
  });
}

/** The key of the request's caller by its address, as the adapter gave it. */
function addressOf(request: Request): string {
  const { ip } = exchangeOf(request);

  if (ip === undefined) {
    throw new TypeError(
      'A rate limit counts by address, and the request has none: an adapter gives it, fetch(request, { ip })',
    );
  }

  return ipKey(ip);
}

/** Where a request stands by the limit nearest of all it was counted by. */
interface Standing {
  readonly limit: number;
  readonly remaining: number;
  /** In seconds from now. */
  readonly reset: number;
}

const standings = new WeakMap<Request, Standing>();

/** Keeps the request's standing by a limit, when it is the nearest yet. */
function standing(request: Request, limit: number, window: Window, now: number): void {
  const remaining = Math.max(0, limit - window.count);
  const known = standings.get(request);

  if (!known || remaining < known.remaining) {
    standings.set(request, {
      limit,
      remaining,
      reset: Math.max(0, Math.ceil((window.resetAt - now) / 1000)),
    });
  }
}

/** The answer's `RateLimit-*` headers, where the request was counted and the handler set none. */
export function rateHeaders(request: Request, headers: Headers): void {
  const known = standings.get(request);

  if (!known || headers.has('ratelimit-limit')) {
    return;
  }

  headers.set('ratelimit-limit', String(known.limit));
  headers.set('ratelimit-remaining', String(known.remaining));
  headers.set('ratelimit-reset', String(known.reset));
}

/**
 * The key of a caller's address: an IPv4 address as it is, an IPv4 inside IPv6 (`::ffff:…`) as
 * IPv4, and an IPv6 address by its /64, as one network hands its hosts a /64.
 */
export function ipKey(ip: string): string {
  const address = ip.replace(/%.*$/, '').toLowerCase();

  if (!address.includes(':')) {
    return address;
  }

  const mapped = /^(?:0{0,4}:){0,5}:?ffff:(\d{1,3}(?:\.\d{1,3}){3})$/.exec(address);

  if (mapped) {
    return mapped[1]!;
  }

  // An embedded IPv4 tail counts as two groups; the network is the first four either way.
  const tailless = address.replace(/(\d{1,3}(?:\.\d{1,3}){3})$/, '0:0');
  const [head = '', tail] = tailless.split('::');
  const left = head === '' ? [] : head.split(':');
  const right = tail === undefined || tail === '' ? [] : tail.split(':');
  const missing = tail === undefined ? 0 : 8 - left.length - right.length;
  const groups = [...left, ...Array.from({ length: missing }, () => '0'), ...right];

  return `${groups
    .slice(0, 4)
    .map((group) => group.replace(/^0+(?=.)/, ''))
    .join(':')}::/64`;
}
