import type { Contract } from '../contract/contract.js';
import type { AnyApi, MetaOf } from '../contract/types.js';
import type { Macros, Routes, Server } from '../server/index.js';

/*
 * A part of an app: what it starts and stops, what it wraps every request in, and the API it
 * serves, by its server and routes, which the app binds with its own options.
 */

/** Where the app is in its life. */
export type AppStatus = 'idle' | 'starting' | 'running' | 'stopping' | 'stopped';

/** What a module knows of its app while a request runs. */
export interface AppState {
  readonly status: AppStatus;
}

/**
 * What a module wraps every request in, in the order of `use`: a request's storage, CORS, a
 * log. It answers by calling `next`, or by itself (a preflight, `/health`).
 */
export type Around = (
  request: Request,
  next: () => Promise<Response>,
  app: AppState,
) => Promise<Response>;

/**
 * A part of an app: what it starts and stops, what it wraps every request in, its routes. `M` is
 * what its API's `meta` schema makes of an operation's: an app whose hooks read another `meta`
 * doesn't take it. A module of no API, or one typed `Module`, says none, and any app takes it.
 */
export interface Module<M = unknown> {
  /** Unique in its app: what its errors are named by. */
  readonly name: string;
  /** Before the app serves: a pool, a queue. Modules start in the order of `use`. */
  readonly start?: () => void | Promise<void>;
  /**
   * As the app stops taking requests, while those under way finish: what winds down beside them
   * (a worker that takes no more jobs and finishes its own). Every module drains at once; the
   * modules' `stop` comes after.
   */
  readonly drain?: () => void | Promise<void>;
  /** As the app stops, in the reverse order: what `start` opened. */
  readonly stop?: () => void | Promise<void>;
  /**
   * How long `drain`, and then `stop`, may each take before the app goes on without it. Defaults
   * to the app's `stopMs`.
   */
  readonly stopMs?: number;
  readonly around?: Around;
  /** For TypeScript only: the `meta` of its operations. */
  readonly '~meta'?: M;
}

/** A module that serves an API: its server, and a route for each of its operations. */
export interface ModuleInit<A extends AnyApi, Ms extends Macros> extends Module {
  /** Its API's server: its options, and the macros its routes take. The app's prefix is its prefix. */
  readonly server: Server<A, Ms>;
  /** Its routes, written with its server, of any of its API's contracts. */
  readonly routes: readonly Pick<Routes<Contract, NoInfer<Ms>>, '~macros'>[];
}

/** What the app binds of a module that serves an API: its server and its routes. */
interface Serving {
  readonly server: Server<AnyApi, Macros>;
  readonly routes: readonly Routes<Contract, Macros>[];
}

/** Each module's server and routes, for the app that binds its operations. */
const served = new WeakMap<Module<unknown>, Serving>();

/**
 * A module that serves an API: the app binds its routes, with the app's texts, problem and
 * limits where its server gives none.
 *
 *   export const core = defineModule({
 *     name: 'core',
 *     server: coreServer,
 *     routes: [flowRoutes, peopleRoutes],
 *     start: () => db.connect(),
 *     stop: () => db.close(),
 *   });
 */
export function defineModule<const A extends AnyApi, Ms extends Macros>(
  init: ModuleInit<A, Ms>,
): Module<MetaOf<A>> {
  const { server, routes, ...module } = init;

  served.set(module, {
    server: server as unknown as Server<AnyApi, Macros>,
    // Every one a `Routes`: the app finds out as it binds them, if one isn't.
    routes: routes as unknown as readonly Routes<Contract, Macros>[],
  });

  // Its `meta` is a type alone: nothing of it is there at run time.
  return module as Module<MetaOf<A>>;
}

/** The server and routes of a module that serves an API; none for one that serves none. */
export function servingOf(module: Module<unknown>): Serving | undefined {
  return served.get(module);
}
