import { Refusal } from './context.js';
import { exchangeOf } from './request.js';

/* How often a caller may ask: counted by the package, with the app's rules and numbers. */

/** A counter's window: how many hits it holds, and when it starts over. */
export interface Window {
  readonly count: number;
  /** In milliseconds since the epoch. */
  readonly resetAt: number;
}

/**
 * Where the counters live: in memory for one process, a database or Redis for several. A hit
 * counts one more in the key's window, or opens a window of `ttlMs` if it has none.
 */
export interface RateStore {
  hit(key: string, ttlMs: number): Window | Promise<Window>;
}

/** Counters in memory, for one process: a window gone is swept as others are hit. */
export function memoryStore(): RateStore {
  const windows = new Map<string, Window>();
  let sweptAt = 0;

  return {
    hit(key, ttlMs) {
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
      const window =
        open && open.resetAt > now
          ? { count: open.count + 1, resetAt: open.resetAt }
          : { count: 1, resetAt: now + ttlMs };

      windows.set(key, window);

      return window;
    },
  };
}

/** A limit: how many hits a window of `ttlMs` takes. */
export interface Limit {
  readonly limit: number;
  readonly ttlMs: number;
}

/** What a request counts against: by its caller's address, by a value of its own, or both. */
export interface RateRule {
  /** The rule's name, unique in the app: `sign-in`. */
  readonly key: string;
  /** By the caller's address, as the adapter gave it: an IPv6 caller by its /64. */
  readonly ip?: Limit;
  /** By a value of the request's: an email, an account. */
  readonly by?: Limit & { readonly value: string };
  /** The refusal's code; none: the operation's only 429 code. */
  readonly code?: string;
}

export interface RateLimiter {
  /**
   * Counts the request by the rule, and refuses it with a 429 and its `Retry-After` once a
   * limit is over: `{ limit, retryAfter }` are the values of its text. The answer tells the
   * caller where it stands (`RateLimit-Limit`, `-Remaining`, `-Reset`), by the limit nearest.
   */
  count(request: Request, rule: RateRule): Promise<void>;
}

/** A rate limiter over its store, by default in memory. */
export function rateLimiter(options: { readonly store?: RateStore } = {}): RateLimiter {
  const store = options.store ?? memoryStore();

  return {
    async count(request, rule) {
      const hits: { readonly key: string; readonly limit: Limit }[] = [];

      if (rule.ip) {
        const { ip } = exchangeOf(request);

        if (ip === undefined) {
          throw new TypeError(
            `The rule "${rule.key}" counts by address, and the request has none: an adapter gives it, fetch(request, { ip })`,
          );
        }

        hits.push({ key: `${rule.key}:ip:${ipKey(ip)}`, limit: rule.ip });
      }

      if (rule.by) {
        hits.push({ key: `${rule.key}:by:${rule.by.value}`, limit: rule.by });
      }

      const windows = await Promise.all(
        hits.map(async ({ key, limit }) => store.hit(key, limit.ttlMs)),
      );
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
              },
            ]
          : [];
      });

      if (over.length === 0) {
        return;
      }

      // The longest wait is the one that lets the request through.
      const longest = over.reduce((a, b) => (b.retryAfter > a.retryAfter ? b : a));

      throw new Refusal({
        status: 429,
        ...(rule.code !== undefined && { code: rule.code }),
        values: longest,
        headers: { 'retry-after': String(longest.retryAfter) },
      });
    },
  };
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
