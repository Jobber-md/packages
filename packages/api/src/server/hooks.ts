import type { Entry } from '../contract/contract.js';
import type { AppState, Module } from './module.js';
import { Refusal } from './options.js';
import type { RefusalInit, Report } from './options.js';
import { perRequest } from './per-request.js';
import { exchangeOf } from './request.js';

/* The app's hooks (`.on`): what each is given, and the module one is at its place in the chain. */

/**
 * A refusal of the whole app, by its status and code: thrown, so `return fail(…)`. The app's
 * `translate` gives its text, as a handler's.
 */
export type AppFail = (
  status: number,
  code: string,
  more?: Omit<RefusalInit, 'status' | 'code'>,
) => never;

/**
 * A request as a hook sees it: the app gave it its id, the adapter its connection, and the router
 * its operation.
 */
export interface RequestEvent {
  readonly request: Request;
  /**
   * The operation the request goes to: none for an address no module has, or a method it
   * doesn't take (a preflight's `OPTIONS`).
   */
  readonly entry: Entry | undefined;
  readonly id: string;
  readonly ip?: string;
  readonly host?: string;
  readonly app: AppState;
  /** Refuses the request: `return fail(503, 'errors.maintenance')`. */
  readonly fail: AppFail;
}

/** An answer as a hook sees it, once the modules after the hook made it. */
export interface ResponseEvent extends RequestEvent {
  readonly response: Response;
  /** From the hook to the answer's headers, in milliseconds. */
  readonly ms: number;
}

/** An error no module expected: a handler's, a macro's, an `around`'s. */
export interface FailureEvent extends RequestEvent {
  readonly error: unknown;
}

/** What the log should know of a request: a refusal not declared, an answer not allowed, a bug. */
export interface ReportEvent extends RequestEvent {
  readonly report: Report;
}

/**
 * What `.on` takes: each a module at its place in the chain, but `error` and `report`, which are
 * the whole app's.
 */
export interface AppHooks {
  /**
   * Before the modules after it. A `Response` it gives, or a refusal (`return fail(…)`), is the
   * answer, and they see none; anything else it returns is no answer.
   */
  readonly request: (event: RequestEvent) => Response | void | Promise<Response | void>;
  /**
   * After the modules after it answered. A `Response` it gives replaces their answer, and so does
   * a refusal; anything else it returns leaves the answer as it is.
   */
  readonly response: (event: ResponseEvent) => Response | void | Promise<Response | void>;
  /**
   * Every unexpected error of a request, wherever it was hooked: the answer is the app's 500 and
   * the hook only sees it. An error of the hook's own is left out: the answer is made.
   */
  readonly error: (event: FailureEvent) => void | Promise<void>;
  /**
   * Every report of a request, wherever it was hooked: a refusal its operation doesn't declare,
   * an answer the contract doesn't allow, an unexpected error (which `error` sees too).
   */
  readonly report: (event: ReportEvent) => void | Promise<void>;
  /** As a module's `start`, at its place in the order. */
  readonly start: () => void | Promise<void>;
  /** As a module's `drain`: while the requests under way finish. */
  readonly drain: () => void | Promise<void>;
  /** As a module's `stop`, at its place in the reverse order. */
  readonly stop: () => void | Promise<void>;
}

const fail: AppFail = (status, code, more) => {
  throw new Refusal({ ...more, status, code });
};

/** Only a `Response` is an answer: a value a hook returns by chance (a `Map`'s `set`) is none. */
const answerOf = (value: unknown): Response | undefined =>
  value instanceof Response ? value : undefined;

/** The operation each request the app answers goes to, as its router found it. */
export const entries = perRequest<Entry>('entry');

/** What a hook knows of a request: its id and connection, its operation, and where the app is. */
export function eventOf(request: Request, app: AppState): RequestEvent {
  const { id, ip, host } = exchangeOf(request);

  return {
    request,
    entry: entries.get(request),
    id,
    app,
    fail,
    ...(ip !== undefined && { ip }),
    ...(host !== undefined && { host }),
  };
}

/** The hooks that are modules: `error` and `report` are the whole app's. */
export type ModuleHook = Exclude<keyof AppHooks, 'error' | 'report'>;

/** A hook as a module of its own, at its place in the chain. */
export function hookModule(name: string, event: ModuleHook, hook: AppHooks[ModuleHook]): Module {
  if (event === 'start' || event === 'drain' || event === 'stop') {
    return { name, [event]: hook as AppHooks['start'] };
  }

  if (event === 'request') {
    const before = hook as AppHooks['request'];

    return {
      name,
      around: async (request, next, app) => answerOf(await before(eventOf(request, app))) ?? next(),
    };
  }

  const after = hook as AppHooks['response'];

  return {
    name,
    around: async (request, next, app) => {
      const began = performance.now();
      const response = await next();
      const ms = Math.round(performance.now() - began);

      return answerOf(await after({ ...eventOf(request, app), response, ms })) ?? response;
    },
  };
}

/** Each hook sees the event; one that fails, at once or later, changes nothing. */
export function see<E>(hooks: readonly ((event: E) => void | Promise<void>)[], event: E): void {
  for (const hook of hooks) {
    try {
      void Promise.resolve(hook(event)).catch(() => {});
    } catch {
      // The answer is made: a hook's own error has nowhere to go.
    }
  }
}
