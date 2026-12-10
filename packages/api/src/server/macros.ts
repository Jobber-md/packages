import type { Entry, Operation } from '../contract/contract.js';
import { ServerRefusal } from './response.js';
import type { RequestOf } from './routes.js';

/*
 * Macros: what a server adds to its routes, each under a name a route's options say a value of.
 * `.macro('timeoutMs', timeout())` and `{ timeoutMs: 5000 }` at a route answer an operation that
 * takes longer with a 504; a route that says none runs without, unless the macro has a default.
 */

/** What every macro and every handler gets before any macro adds to it: the request. */
export interface BaseInput {
  readonly request: Request;
}

/** Where a macro runs: the request, its operation, and the answer's headers, which the handler may change. */
export interface MacroAt {
  readonly request: Request;
  readonly entry: Entry;
  readonly headers: Headers;
}

/**
 * A macro's value that depends on the route's input, as a rate limit's `key` reads its body: a
 * type lambda, its `value` read with `input` set to the route's.
 *
 *   interface Limits extends ByInput { readonly value: readonly RateLimit<this['input']>[] }
 */
export interface ByInput {
  readonly input: unknown;
  readonly value: unknown;
}

/** A macro's value at a route whose input is `I`. */
export type ValueAt<V, I> = V extends ByInput ? (V & { readonly input: I })['value'] : V;

/** What `beforeHandle` gets of a route it doesn't know: the request checked, its parts unknown. */
export interface CheckedInput extends BaseInput {
  readonly params: unknown;
  readonly query: unknown;
  readonly headers: unknown;
  readonly body: unknown;
}

/**
 * What a macro does with its value, where a route enables it: each hook is optional.
 *
 * - `derive` runs before the request is checked, in the order the macros were added: what it
 *   returns is added to the input of the macros that need it and of the handler (a caller). It
 *   gets the request and what the macros it `needs` added.
 * - `beforeHandle` runs once the request is checked, before the handler: it gets the route's
 *   whole input (a rate limit read by the body).
 * - `around` wraps the rest of the operation, the other macros' hooks too: it answers by calling
 *   `next` (a timeout, a cache rule).
 *
 * Each refuses by throwing a `Refusal`, answered as its operation declares.
 */
export interface MacroDef<V, Out extends object, Needs extends string> {
  /** The value of a route that says none; without one, the macro is off unless the route says one. */
  readonly default?: V;
  /** The macros whose additions `derive` and `beforeHandle` read: a route can't turn one off and keep this one on. */
  readonly needs?: readonly Needs[];
  readonly derive?: (value: V, input: never, at: MacroAt) => Out | Promise<Out>;
  readonly beforeHandle?: (value: V, input: never, at: MacroAt) => void | Promise<void>;
  readonly around?: (value: V, next: () => Promise<Response>, at: MacroAt) => Promise<Response>;
}

/**
 * A macro as a server's chain keeps it, for TypeScript: its value, what it adds, whether it has
 * a default, the macros it needs.
 */
export interface Macro<
  V = unknown,
  Out extends object = object,
  Default extends boolean = boolean,
  Needs extends string = string,
> {
  readonly value: V;
  readonly out: Out;
  readonly default: Default;
  readonly needs: Needs;
}

/** A server's macros by name. */
export type Macros = { readonly [name: string]: Macro };

/** A macro as the server runs it: its name and its hooks, of any value. */
export interface RunMacro {
  readonly name: string;
  readonly default?: unknown;
  readonly needs: readonly string[];
  readonly derive?: (value: unknown, input: object, at: MacroAt) => object | Promise<object>;
  readonly beforeHandle?: (value: unknown, input: object, at: MacroAt) => void | Promise<void>;
  readonly around?: (
    value: unknown,
    next: () => Promise<Response>,
    at: MacroAt,
  ) => Promise<Response>;
}

/* A route's options and its input. */

/** Whether the macro `K` runs at a route of options `O`: said and not `false`, or on by default. */
type Enabled<Ms extends Macros, O, K extends keyof Ms> = K extends keyof O
  ? [O[K]] extends [false | undefined]
    ? false
    : true
  : Ms[K]['default'];

/** The macros that run at a route of options `O`. */
export type EnabledKeys<Ms extends Macros, O> = {
  [K in keyof Ms]: Enabled<Ms, O, K> extends true ? K : never;
}[keyof Ms];

type Intersect<U> = (U extends unknown ? (u: U) => void : never) extends (i: infer I) => void
  ? I
  : never;

/** What the macros that run at a route add to its input, all at once. */
export type Added<Ms extends Macros, O> = [EnabledKeys<Ms, O>] extends [never]
  ? object
  : Intersect<
        { [K in EnabledKeys<Ms, O>]: Ms[K]['out'] }[EnabledKeys<Ms, O>]
      > extends infer A extends object
    ? A
    : object;

/** What a route's handler, and its options' functions, get: the request checked, what its macros added. */
export type RouteInput<Op extends Operation, Ms extends Macros, O> = BaseInput &
  RequestOf<Op> &
  Added<Ms, O>;

/** The macros that run at a route while one they need doesn't. */
type Unmet<Ms extends Macros, O> = {
  [K in EnabledKeys<Ms, O>]: [Exclude<Ms[K]['needs'], EnabledKeys<Ms, O>>] extends [never]
    ? never
    : K;
}[EnabledKeys<Ms, O>];

/** What a route's options may be, before TypeScript reads them back: a plain value or `false` per macro. */
export type OptionFlags<Ms extends Macros> = {
  readonly [K in keyof Ms]?: Ms[K]['value'] extends ByInput ? unknown : Ms[K]['value'] | false;
};

/**
 * A route's options as written, read back into `O`: a plain value is itself; one that depends on
 * the input is typed by what the other options turned on; a macro whose needs this route turns
 * off is an error that names them. Homomorphic over `O`, and intersected with nothing, or
 * TypeScript can't type the functions in it.
 */
export type RouteOptions<Ms extends Macros, Op extends Operation, O> = {
  [K in keyof O]: K extends keyof Ms
    ? K extends Unmet<Ms, O>
      ? `"${K & string}" needs ${Exclude<Ms[K]['needs'], EnabledKeys<Ms, O>> & string}, which this route turns off`
      : Ms[K]['value'] extends ByInput
        ? ValueAt<Ms[K]['value'], RouteInput<Op, Ms, O>> | false
        : O[K]
    : never;
};

/** What `derive` gets: the request, and what the macros it needs add. */
export type NeededInput<Ms extends Macros, N extends string> = BaseInput &
  ([N] extends [never] ? object : Intersect<Ms[N & keyof Ms]['out']>);

/**
 * The value a route gives the macro, its default where it names none; `undefined`: off, as
 * `false` or `undefined` under its name says.
 */
export function valueOf(macro: RunMacro, options: Readonly<Record<string, unknown>>): unknown {
  if (!(macro.name in options)) {
    return macro.default;
  }

  const given = options[macro.name];

  return given === false ? undefined : given;
}

/* The package's own macros, beside `rateLimit` (limits.ts). */

/**
 * `timeoutMs: 5000` at a route: an operation that hasn't answered in time is a 504, with its
 * status's code. The handler goes on, as nothing can stop it from outside: it is the answer that
 * doesn't wait. A stream of events has answered once it starts. With a `default`, every route
 * that says none has it.
 */
export function timeout<const D extends number | undefined = undefined>(
  options: { readonly default?: D } = {},
): {
  readonly default: D;
  readonly around: (ms: number, next: () => Promise<Response>) => Promise<Response>;
} {
  return {
    default: options.default as D,
    around: async (ms, next) => {
      let timer: ReturnType<typeof setTimeout> | undefined;
      const late = new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new ServerRefusal(504)), ms);
      });

      try {
        return await Promise.race([next(), late]);
      } finally {
        clearTimeout(timer);
      }
    },
  };
}

/**
 * `cache: 'private, max-age=60'` at a route: the `Cache-Control` of a success, unless its handler
 * set one. A refusal is never kept.
 */
export function cacheControl(): {
  readonly around: (value: string, next: () => Promise<Response>) => Promise<Response>;
} {
  return {
    around: async (value, next) => {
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
    },
  };
}
