import type { Entry, Operation } from '../contract/contract.js';
import type { Handler } from './handler.js';
import type { Step } from './middleware.js';
import type { RunOptions } from './options.js';

/* The app's operations: each module's routes bound to its options, one router for them all. */

/**
 * A route as a module keeps it: its operation, the module's middleware written before it, its
 * own, and its handler.
 */
export interface Route {
  readonly operation: Operation;
  /** The module's (`.use`), run before the request's parts are checked. */
  readonly before: readonly Step[];
  /** Its own, given before its handler, run once they are. */
  readonly after: readonly Step[];
  readonly handle: Handler<Operation, object>;
}

/** An operation the app may run: its entry, its route, its module's options. */
export interface Bound {
  readonly entry: Entry;
  readonly route: Route;
  readonly options: RunOptions;
}

/**
 * A module's routes, each bound to its operation's entry and the module's options. An operation
 * of its contract without a route throws here, as the module joins its app.
 */
export function bind(
  options: RunOptions,
  operations: readonly { readonly operation: Operation; readonly entry: Entry }[],
  routes: readonly Route[],
): Bound[] {
  const byOperation = new Map(routes.map((route) => [route.operation, route]));
  const missing = operations.filter(({ operation }) => !byOperation.has(operation));

  if (missing.length > 0) {
    throw new TypeError(
      `${missing.map(({ entry }) => entry.address).join(', ')} of the contract ${missing.length === 1 ? 'has' : 'have'} no route`,
    );
  }

  return operations.map(({ operation, entry }) => ({
    entry,
    route: byOperation.get(operation)!,
    options,
  }));
}

/** Where a request goes: an operation and its params, an address by other methods, or none. */
export type Found =
  | {
      readonly kind: 'operation';
      readonly bound: Bound;
      readonly params: Record<string, string>;
      readonly url: URL;
      /** A HEAD is its GET without the body. */
      readonly head: boolean;
    }
  | { readonly kind: 'methods'; readonly allowed: readonly string[] }
  | { readonly kind: 'none' }
  /** A path outside the app's prefix. */
  | { readonly kind: 'outside' };

/** Every operation of the app, by its method and path under the prefix. */
export interface Router {
  find(request: Request): Found;
}

/**
 * The app's router: a path matched only against routes of as many segments, segment by segment
 * from the left, an exact segment before a param at each.
 */
export function createRouter(operations: readonly Bound[], prefix = ''): Router {
  const cut = prefix.replace(/\/+$/, '');
  const patterns = operations.map((bound) => patternOf(bound)).toSorted(byPriority);
  const bySize = new Map<number, Pattern[]>();

  for (const pattern of patterns) {
    const size = pattern.names.length;
    const same = bySize.get(size);

    if (same) {
      same.push(pattern);
    } else {
      bySize.set(size, [pattern]);
    }
  }

  return {
    find(request) {
      const url = new URL(request.url);
      const path = withoutPrefix(url.pathname, cut);

      if (path === undefined) {
        return { kind: 'outside' };
      }

      const segments = path.split('/');
      const head = request.method === 'HEAD';
      const method = head ? 'GET' : request.method;
      const allowed = new Set<string>();

      for (const pattern of bySize.get(segments.length) ?? []) {
        const params = match(pattern, segments);

        if (!params) {
          continue;
        }

        if (pattern.bound.entry.method !== method) {
          allowed.add(pattern.bound.entry.method);
          continue;
        }

        return { kind: 'operation', bound: pattern.bound, params, url, head };
      }

      if (allowed.size === 0) {
        return { kind: 'none' };
      }

      if (allowed.has('GET')) {
        allowed.add('HEAD');
      }

      return { kind: 'methods', allowed: [...allowed] };
    },
  };
}

/** The path under the prefix, a whole segment of it: `/api` serves `/api/flows`, not `/apix/flows`. */
function withoutPrefix(pathname: string, prefix: string): string | undefined {
  if (pathname === prefix) {
    return '/';
  }

  return pathname.startsWith(`${prefix}/`) ? pathname.slice(prefix.length) : undefined;
}

/** A route's path split once: a param's name where one stands, `undefined` for an exact segment. */
interface Pattern {
  readonly bound: Bound;
  readonly segments: readonly string[];
  readonly names: readonly (string | undefined)[];
}

function patternOf(bound: Bound): Pattern {
  const segments = bound.entry.path.split('/');
  const names = segments.map((segment) => (segment.startsWith(':') ? segment.slice(1) : undefined));

  return { bound, segments, names };
}

/**
 * Which route is tried first: at the first segment where one is exact and the other a param, the
 * exact one, `/flows/drafts/:draft` before `/flows/:flow/steps`, however many params follow. A
 * route that doesn't match is passed by for the next: with `/flows/drafts/latest` and
 * `/flows/:flow/steps`, `/flows/drafts/steps` is the second's. Paths of one shape keep their
 * order; paths of other lengths never meet, as an address is matched only against its own.
 */
function byPriority(a: Pattern, b: Pattern): number {
  if (a.names.length !== b.names.length) {
    return a.names.length - b.names.length;
  }

  for (const [i, name] of a.names.entries()) {
    const exact = name === undefined;

    if (exact !== (b.names[i] === undefined)) {
      return exact ? -1 : 1;
    }
  }

  return 0;
}

/** The params of a path, split, its route matches; `undefined` when it doesn't. */
function match(
  { segments, names }: Pattern,
  given: readonly string[],
): Record<string, string> | undefined {
  // The exact segments first: they tell most routes apart before a param is decoded.
  for (const [i, name] of names.entries()) {
    if (name === undefined && segments[i] !== given[i]) {
      return undefined;
    }
  }

  const params: Record<string, string> = {};

  for (const [i, name] of names.entries()) {
    const value = given[i] as string;

    if (name === undefined) {
      continue;
    }

    if (value === '') {
      return undefined;
    }

    try {
      params[name] = decodeURIComponent(value);
    } catch {
      return undefined;
    }
  }

  return params;
}
