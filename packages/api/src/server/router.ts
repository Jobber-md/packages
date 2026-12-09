import type { Api, Contract, Entry } from '../contract/contract.js';
import type { ServerOptions } from './context.js';
import { routesOf } from './routes.js';
import type { Route, Routes } from './routes.js';

/* The app's operations: each module's routes bound to its options, one router for them all. */

/** An operation the app may run: its entry, its handler, and its module's options. */
export interface Bound {
  readonly entry: Entry;
  readonly handle: Route['handle'];
  readonly options: ServerOptions<unknown>;
}

/**
 * A module's routes, each bound to its operation and the module's options. An operation without
 * a route, a route of an operation outside the API, or two for one, throw here, as the module
 * joins its app.
 */
export function bind<Ctx>(
  options: ServerOptions<Ctx>,
  api: Api,
  routes: readonly Routes<Contract, Ctx>[],
): Bound[] {
  const handlers = new Map<Entry, Route['handle']>();
  const problems: string[] = [];
  // A route is of the very operation the API was joined from, not of another at its address.
  const byOperation = new Map(
    api.contracts
      .flat()
      .map((operation) => [operation, api.operations[`${operation.method} ${operation.path}`]!]),
  );

  for (const route of routes.flatMap((one) => routesOf(one))) {
    const entry = byOperation.get(route.operation);
    const address = `${route.operation.method} ${route.operation.path}`;

    if (!entry) {
      problems.push(`${address} has a route, and isn't in the API's contracts`);
    } else if (handlers.has(entry)) {
      problems.push(`${address} has two routes`);
    } else {
      handlers.set(entry, route.handle);
    }
  }

  for (const entry of byOperation.values()) {
    if (!handlers.has(entry)) {
      problems.push(`${entry.address} has no route`);
    }
  }

  if (problems.length > 0) {
    throw new TypeError(`The API's routes don't match its contracts:\n${problems.join('\n')}`);
  }

  const loose = options as ServerOptions<unknown>;

  return [...handlers].map(([entry, handle]) => ({ entry, handle, options: loose }));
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

/** The app's router: exact segments before params, a path matched only against routes of as many segments. */
export function createRouter(operations: readonly Bound[], prefix = ''): Router {
  const cut = prefix.replace(/\/+$/, '');
  // Exact segments before params: `/flows/drafts` before `/flows/:flow`.
  const patterns = operations
    .map((bound) => patternOf(bound))
    .toSorted(
      (a, b) => a.params - b.params || b.bound.entry.path.length - a.bound.entry.path.length,
    );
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
  readonly params: number;
}

function patternOf(bound: Bound): Pattern {
  const segments = bound.entry.path.split('/');
  const names = segments.map((segment) => (segment.startsWith(':') ? segment.slice(1) : undefined));

  return {
    bound,
    segments,
    names,
    params: names.filter((name) => name !== undefined).length,
  };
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
