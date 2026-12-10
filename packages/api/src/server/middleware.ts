import type { Entry } from '../contract/contract.js';
import { ServerRefusal } from './response.js';

/*
 * Middleware: what runs before a handler, as Hono has it. A module's `.use(m)` runs it at each
 * route written after it, before the request's parts are checked; a route's own, given before its
 * handler, once they are. `middleware` adds to the handler's input or refuses; `wrap` answers by
 * calling `next`, around everything after it.
 */

/** What every middleware gets: the request, its operation, and the answer's headers. */
export interface MiddlewareInput {
  readonly request: Request;
  readonly entry: Entry;
  /** The answer's headers, which the handler may change. */
  readonly responseHeaders: Headers;
}

/**
 * A middleware that needs `In` of the input before it (what another added, or a route's checked
 * parts) and adds `Out` to it. Made by `middleware` or `wrap`, never by hand.
 */
export interface Middleware<In extends object = object, Out extends object = object> {
  /**
   * For TypeScript only, and never there at run time: what it needs, and what it adds. Required,
   * so an object that isn't a middleware is a type error.
   */
  readonly '~types': { readonly in: (input: In) => void; readonly out: Out };
}

/** A middleware as a route runs it. */
export type Step =
  | {
      readonly kind: 'add';
      readonly run: (input: object) => object | void | Promise<object | void>;
    }
  | {
      readonly kind: 'wrap';
      readonly run: (input: object, next: () => Promise<Response>) => Promise<Response>;
    };

/** Each middleware's step, kept apart: what a module holds is opaque. */
const steps = new WeakMap<object, Step>();

/** The step of a middleware, for the module that runs it. */
export function stepOf(given: Middleware<never>): Step {
  const step = steps.get(given);

  if (!step) {
    throw new TypeError('Not a middleware: one is made by `middleware` or `wrap`');
  }

  return step;
}

/**
 * A middleware that adds what it returns to the input of what comes after it, the handler's
 * too, or refuses by throwing a `Refusal`. It needs what its parameter's type names beside
 * `MiddlewareInput`.
 *
 *   export const auth = middleware(async ({ request }) => ({ caller: await callerOf(request) }));
 *   export const admin = middleware(({ caller }: MiddlewareInput & { caller: Caller }) => {
 *     if (!caller.admin) throw new Refusal({ status: 403 });
 *   });
 */
export function middleware<In extends object = object, R extends object | void = void>(
  run: (input: MiddlewareInput & In) => R | Promise<R>,
): Middleware<In, R extends object ? R : object> {
  // Its types are TypeScript's alone: the object is a key of `steps`.
  const made = {} as Middleware<In, R extends object ? R : object>;

  steps.set(made, { kind: 'add', run: run as (input: object) => object | void });

  return made;
}

/**
 * A middleware around everything after it: it answers by calling `next`, or by itself. A refusal
 * after it comes back as its answer, so it sees every response (a cache rule, a log).
 *
 *   const timing = wrap(async ({ responseHeaders }, next) => {
 *     const began = performance.now();
 *     const response = await next();
 *     …
 *   });
 */
export function wrap<In extends object = object>(
  run: (input: MiddlewareInput & In, next: () => Promise<Response>) => Promise<Response>,
): Middleware<In> {
  const made = {} as Middleware<In>;

  steps.set(made, {
    kind: 'wrap',
    run: run as (input: object, next: () => Promise<Response>) => Promise<Response>,
  });

  return made;
}

/* The package's own middleware, beside `rateLimiter` (limits.ts). */

/**
 * An operation that hasn't answered in `ms` is a 504, with its status's code. The handler goes
 * on, as nothing can stop it from outside: it is the answer that doesn't wait. A stream of events
 * has answered once it starts.
 */
export function timeout(ms: number): Middleware {
  return wrap(async (_input, next) => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const late = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new ServerRefusal(504)), ms);
    });

    try {
      return await Promise.race([next(), late]);
    } finally {
      clearTimeout(timer);
    }
  });
}

/**
 * The `Cache-Control` of a success, `'private, max-age=60'`, unless its handler set one. A
 * refusal is never kept.
 */
export function cacheControl(value: string): Middleware {
  return wrap(async (_input, next) => {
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
  });
}
