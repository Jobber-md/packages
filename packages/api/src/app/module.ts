/*
 * A part of an app: what it starts and stops, and what it wraps every request in. One that serves
 * a contract is an `Api` (api.ts); any object with a name is a module.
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

/** A part of an app: what it starts and stops, what it wraps every request in, its routes. */
export interface Module {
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
}
