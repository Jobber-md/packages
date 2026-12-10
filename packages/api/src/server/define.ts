import type { Contract, Entry } from '../contract/contract.js';
import type { AnyApi } from '../contract/types.js';
import type { CheckedInput, Macro, MacroAt, Macros, NeededInput, RunMacro } from './macros.js';
import { valueOf } from './macros.js';
import type { AppSettings, Inherited, RunOptions, ServerOptions } from './options.js';
import { bind } from './router.js';
import type { Bound } from './router.js';
import { Routes, routesOf } from './routes.js';

/*
 * A server over an API: its options once, and its macros, each added under a name, which its
 * routes enable by that name. `defineServer` makes it; a module of `/app` serves its routes.
 */

/** What `.macro` takes: a value's hooks, written inline or made by a macro of the package's. */
export interface MacroInit<V, Out extends object, Ms extends Macros, N extends string, D> {
  /** The value of a route that says none: the macro runs at every route that doesn't turn it off. */
  readonly default?: D;
  /** The macros whose additions it reads, added before it: a route can't turn one off and keep this one on. */
  readonly needs?: readonly N[];
  /** Before the request is checked: what it returns is added to the input (a caller). */
  readonly derive?: (value: V, input: NeededInput<Ms, N>, at: MacroAt) => Out | Promise<Out>;
  /** Once the request is checked, before the handler: the route's whole input. */
  readonly beforeHandle?: (
    value: V,
    input: CheckedInput & NeededInput<Ms, N>,
    at: MacroAt,
  ) => void | Promise<void>;
  /** Around the rest of the operation: it answers by calling `next`. */
  readonly around?: (value: V, next: () => Promise<Response>, at: MacroAt) => Promise<Response>;
}

/** A server over the API `A`, with the macros `Ms`: the routes it writes. A module of `/app` serves them. */
export interface Server<A extends AnyApi, Ms extends Macros> {
  /**
   * A macro under `name`, after those added before it: their `derive` run in this order, each
   * `around` wraps those after it. A route enables it by its name. Adding one makes a new server:
   * the routes are written with the last.
   *
   *   .macro('auth', {
   *     default: 'person',
   *     derive: async (access: Access, { request }) => ({ caller: await authenticate(request, access) }),
   *   })
   */
  macro<
    const K extends string,
    V,
    Out extends object = object,
    const N extends keyof Ms & string = never,
    const D extends V | undefined = undefined,
  >(
    name: K extends keyof Ms ? `The server has a macro "${K}" already` : K,
    init: MacroInit<V, Out, Ms, N, D>,
  ): Server<A, Ms & { readonly [_ in K]: Macro<V, Out, undefined extends D ? false : true, N> }>;
  /** A resource's routes, against its contract, one of the API's. */
  routes<const C extends A['contracts'][number]>(contract: C): Routes<C, Ms>;
}

/** Each server's API, options and macros, for an app that binds its modules' operations. */
const servers = new WeakMap<
  object,
  { readonly api: AnyApi; readonly options: ServerOptions; readonly macros: readonly RunMacro[] }
>();

/** A server and the macros it has so far. */
function serverOf(
  api: AnyApi,
  options: ServerOptions,
  macros: readonly RunMacro[],
): Server<AnyApi, Macros> {
  const server: Server<AnyApi, Macros> = {
    macro: (name: string, init: MacroInit<unknown, object, Macros, string, unknown>) => {
      if (macros.some((one) => one.name === name)) {
        throw new TypeError(`The server has a macro "${name}" already`);
      }

      const needs = init.needs ?? [];
      const missing = needs.filter((one) => !macros.some((known) => known.name === one));

      if (missing.length > 0) {
        throw new TypeError(
          `The macro "${name}" needs ${missing.join(', ')}, which no macro before it is`,
        );
      }

      return serverOf(api, options, [
        ...macros,
        { ...(init as Omit<RunMacro, 'name' | 'needs'>), name, needs },
      ]);
    },
    routes: (contract: Contract) =>
      new Routes(
        contract,
        server,
        macros.map((one) => one.name),
      ),
  } as never;

  servers.set(server, { api, options, macros });

  return server;
}

/**
 * A server over its API: its texts, problem and limits, said once, for every operation of its
 * routes; its macros, added with `.macro`. A module of `/app` serves its routes, with the app's
 * options where it gives none.
 *
 *   export const server = defineServer(api, { translate })
 *     .macro('auth', { default: 'person', derive: async (access: Access, { request }) => ({ caller: … }) })
 *     .macro('rateLimit', rateLimit({ store }))
 *     .macro('timeoutMs', timeout({ default: 30_000 }));
 *
 *   export const flowRoutes = server
 *     .routes(flows)
 *     .get('/flows', async ({ caller, response }) => response(200, await flowsOf(caller)));
 */
export function defineServer<const A extends AnyApi>(
  api: A,
  options: ServerOptions = {},
): Server<A, {}> {
  return serverOf(api, options, []) as unknown as Server<A, {}>;
}

/** The operations of a server's API, which its app's modules answer between them. */
export function operationsOf(server: Server<AnyApi, Macros>): readonly Entry[] {
  const known = servers.get(server);

  if (!known) {
    throw new TypeError('Not a server of defineServer');
  }

  return Object.values(known.api.operations);
}

/**
 * A module's operations, bound by its app: the server's options, the app's where the server
 * says nothing, what only the app says, and each route's macros with their values. A route of
 * another server, or a macro on at a route while one it needs is off, throws here.
 */
export function bindModule(
  server: Server<AnyApi, Macros>,
  routes: readonly Routes<Contract, Macros>[],
  inherited: Inherited,
  settings: AppSettings,
): Bound[] {
  const known = servers.get(server);

  if (!known) {
    throw new TypeError('Not a server of defineServer');
  }

  const options: Record<string, unknown> = { ...inherited };

  for (const [name, value] of Object.entries(known.options)) {
    if (value !== undefined) {
      options[name] = value;
    }
  }

  for (const one of routes) {
    if (!(one instanceof Routes)) {
      throw new TypeError("A module's routes are made by its server's `routes`");
    }

    if (routesOf(one).server !== server) {
      throw new TypeError("A module's routes are written with its server, not another");
    }
  }

  const run = { ...options, ...settings } as RunOptions;

  return bind(run, known.api, routes, (route, entry) => {
    const macros = known.macros.flatMap((macro) => {
      const value = valueOf(macro, route.options);

      return value === undefined ? [] : [{ macro, value }];
    });
    const on = new Set(macros.map(({ macro }) => macro.name));

    for (const { macro } of macros) {
      const off = macro.needs.filter((one) => !on.has(one));

      if (off.length > 0) {
        throw new TypeError(
          `${entry.address}: "${macro.name}" needs ${off.join(', ')}, which this route turns off`,
        );
      }
    }

    return macros;
  });
}
