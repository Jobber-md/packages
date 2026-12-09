import type { Contract } from '../contract/contract.js';
import type { AnyApi, MetaOf } from '../contract/types.js';
import type { Context, Routes } from '../server/index.js';

/*
 * A part of an app: what it starts and stops, what it wraps every request in, and the API it
 * serves, by its context and routes, which the app binds with its own options.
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

/** A module that serves an API: its context, and a route for each of its operations. */
export interface ModuleInit<A extends AnyApi, Ctx> extends Module {
  /** Its API's context, with no prefix of its own: the app's is its prefix. */
  readonly context: Context<A, Ctx>;
  /** Its routes, written with its context: what their handlers get is what `context` returns. */
  readonly routes: readonly Routes<Contract, NoInfer<Ctx>>[];
}

/** Each module's context and routes, for the app that binds its operations. */
const served = new WeakMap<
  Module<unknown>,
  { context: Context<AnyApi, unknown>; routes: readonly Routes<Contract, unknown>[] }
>();

/**
 * A module that serves an API: the app builds its server, with the app's texts, problem and
 * limits where its context gives none.
 *
 *   export const core = defineModule({
 *     name: 'core',
 *     context: coreContext,
 *     routes: [flowRoutes, peopleRoutes],
 *     start: () => db.connect(),
 *     stop: () => db.close(),
 *   });
 */
export function defineModule<const A extends AnyApi, Ctx>(
  init: ModuleInit<A, Ctx>,
): Module<MetaOf<A>> {
  const { context, routes, ...module } = init;

  served.set(module, {
    context: context as unknown as Context<AnyApi, unknown>,
    routes: routes as unknown as readonly Routes<Contract, unknown>[],
  });

  // Its `meta` is a type alone: nothing of it is there at run time.
  return module as Module<MetaOf<A>>;
}

/** The context and routes of a module that serves an API; none for one that serves none. */
export function servingOf(
  module: Module<unknown>,
): { context: Context<AnyApi, unknown>; routes: readonly Routes<Contract, unknown>[] } | undefined {
  return served.get(module);
}
