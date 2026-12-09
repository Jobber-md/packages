import type { Entry, Meta } from '../contract/contract.js';
import { exchangeOf, Refusal } from '../server/index.js';
import type { Connection, Macros, RefusalInit, Report } from '../server/index.js';
import {
  bindModule,
  createRouter,
  exchange,
  noOperation,
  refuse,
  runFound,
} from '../server/internal.js';
import type {
  AppSettings,
  Bound,
  Inherited,
  Router,
  ServerOptions,
  StatusCodes,
} from '../server/internal.js';
import { servingOf } from './module.js';
import type { AppState, AppStatus, Module } from './module.js';

/*
 * An app of modules: each module its API's server, what it starts and stops, and what it wraps
 * every request in. The app owns the process's life (its modules started in order, stopped in
 * reverse, a module that fails to start undoing the rest) and the request (its id, its path to
 * the module that serves it, the answers no module gives).
 */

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
 * its operation. `M` is the app's `meta`.
 */
export interface RequestEvent<M = Meta> {
  readonly request: Request;
  /**
   * The operation the request goes to, with the `meta` its contract says: none for an address no
   * module has, or a method it doesn't take (a preflight's `OPTIONS`).
   */
  readonly entry: Entry<M> | undefined;
  readonly id: string;
  readonly ip?: string;
  readonly host?: string;
  readonly app: AppState;
  /** Refuses the request: `return fail(503, 'errors.maintenance')`. */
  readonly fail: AppFail;
}

/** An answer as a hook sees it, once the modules after the hook made it. */
export interface ResponseEvent<M = Meta> extends RequestEvent<M> {
  readonly response: Response;
  /** From the hook to the answer's headers, in milliseconds. */
  readonly ms: number;
}

/** An error no module expected: a handler's, a context's, an `around`'s. */
export interface FailureEvent<M = Meta> extends RequestEvent<M> {
  readonly error: unknown;
}

/** What the log should know of a request: a refusal not declared, an answer not allowed, a bug. */
export interface ReportEvent<M = Meta> extends RequestEvent<M> {
  readonly report: Report;
}

/**
 * What `.on` takes: each a module at its place in the chain, but `error` and `report`, which are
 * the whole app's. `M` is the app's `meta`.
 */
export interface AppHooks<M = Meta> {
  /**
   * Before the modules after it. A `Response` it gives, or a refusal (`return fail(…)`), is the
   * answer, and they see none; anything else it returns is no answer.
   */
  readonly request: (event: RequestEvent<M>) => Response | void | Promise<Response | void>;
  /**
   * After the modules after it answered. A `Response` it gives replaces their answer, and so does
   * a refusal; anything else it returns leaves the answer as it is.
   */
  readonly response: (event: ResponseEvent<M>) => Response | void | Promise<Response | void>;
  /**
   * Every unexpected error of a request, wherever it was hooked: the answer is the app's 500 and
   * the hook only sees it. An error of the hook's own is left out: the answer is made.
   */
  readonly error: (event: FailureEvent<M>) => void | Promise<void>;
  /**
   * Every report of a request, wherever it was hooked: a refusal its operation doesn't declare,
   * an answer the contract doesn't allow, an unexpected error (which `error` sees too).
   */
  readonly report: (event: ReportEvent<M>) => void | Promise<void>;
  /** As a module's `start`, at its place in the order. */
  readonly start: () => void | Promise<void>;
  /** As a module's `drain`: while the requests under way finish. */
  readonly drain: () => void | Promise<void>;
  /** As a module's `stop`, at its place in the reverse order. */
  readonly stop: () => void | Promise<void>;
}

/**
 * What an app says once, for all its modules and for the answers no module gives; `M` is its
 * `meta`.
 */
export interface AppOptions<M = Meta> extends Omit<Inherited, 'macros'> {
  /**
   * What an operation's `meta` asks of it, by key, for every module's: a module's context gives
   * its own under a key.
   */
  readonly macros?: Macros<M>;
  /** A path the app is served under, cut before matching: `/api`. Its modules have none. */
  readonly prefix?: string;
  /**
   * The answer to a path outside the prefix that no module answered: the app's 404 problem by
   * default; a page's plain 404, a redirect. It runs inside the modules, as an operation would.
   */
  readonly outside?: (request: Request) => Response | Promise<Response>;
  /**
   * The code of a status no operation names: an address no module has, a 413, a 500. A status
   * without one is `http-<status>`.
   */
  readonly statusCodes?: StatusCodes;
  /**
   * The header a request's id comes in and goes back in: the caller's, when it gives a fitting
   * one, or a new one. Defaults to `x-request-id`, as the client reads it.
   */
  readonly requestIdHeader?: string;
  /** How long a module's `drain`, and then its `stop`, may each take. Defaults to 10 s. */
  readonly stopMs?: number;
}

/**
 * Whether a module's `meta` is what the app's hooks read: one that says none fits any app; one
 * that lacks what the app reads is an error at its `use`.
 */
type MetaFits<X, M> = unknown extends X ? unknown : { readonly '~meta'?: M };

/** An app of modules; `M` is its `meta`, as every hook reads it. */
export interface App<M = Meta> {
  /**
   * A module, after those before it. Modules are added before the app starts. A module whose
   * operations' `meta` isn't the app's is a type error: its hooks would read what isn't there.
   */
  use<X>(module: Module<X> & MetaFits<X, M>): App<M>;
  /**
   * A hook: `request`, `response`, `start`, `drain` and `stop` are each a module at this place in the
   * chain; `error` and `report` see every unexpected error and every report of the app's
   * requests, wherever they are hooked.
   *
   *   app.use(core).on('response', ({ id, response, ms }) => log.info({ id, status: response.status, ms }))
   */
  on<E extends keyof AppHooks<M>>(event: E, hook: AppHooks<M>[E]): App<M>;
  /**
   * Starts the modules in order. One that fails stops those started, in reverse, and its
   * error is thrown.
   */
  start(): Promise<void>;
  /**
   * As the server takes no more requests, beside those under way: every started module's
   * `drain`, at once, each within its time. The app is `stopping` from here, though it still
   * answers. Once: a second call gets the first's promise; their errors are thrown together.
   */
  drain(): Promise<void>;
  /**
   * Drains the app, unless it was, then stops the started modules in reverse order, each within
   * its time. A module that fails or takes too long doesn't keep the rest from stopping: their
   * errors are thrown together after.
   */
  stop(): Promise<void>;
  /**
   * Answers a request: the request's id, each module's `around`, and the module whose routes have
   * its path. What the adapter knows of the connection goes with it.
   */
  fetch(request: Request, connection?: Connection): Promise<Response>;
  /**
   * An error before the app's own work (an adapter's 413), answered as the app answers one:
   * through each module's `around` and hook, as any request, but to no operation.
   */
  refuse(error: unknown, request: Request, connection?: Connection): Promise<Response>;
  readonly status: AppStatus;
}

const fail: AppFail = (status, code, more) => {
  throw new Refusal({ ...more, status, code });
};

/** Only a `Response` is an answer: a value a hook returns by chance (a `Map`'s `set`) is none. */
const answerOf = (value: unknown): Response | undefined =>
  value instanceof Response ? value : undefined;

/** The operation each request the app answers goes to, as its router found it. */
const entries = new WeakMap<Request, Entry>();

/** What a hook knows of a request: its id and connection, its operation, and where the app is. */
function eventOf(request: Request, app: AppState): RequestEvent {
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

/** A path split once: a param's segment matches any. */
const segmentsOf = (path: string) => path.split('/');

/** Whether two paths could be one address: as many segments, each the same or a param. */
function overlap(a: string, b: string): boolean {
  const left = segmentsOf(a);
  const right = segmentsOf(b);

  return (
    left.length === right.length &&
    left.every(
      (segment, i) =>
        segment === right[i] || segment.startsWith(':') || (right[i] ?? '').startsWith(':'),
    )
  );
}

/** A promise that rejects once its time is up. */
async function within(
  work: () => void | Promise<void>,
  ms: number,
  name: string,
  verb: 'drain' | 'stop',
): Promise<void> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<never>((_, reject) => {
    timer = setTimeout(
      () => reject(new Error(`The module "${name}" didn't ${verb} in ${String(ms)} ms`)),
      ms,
    );
  });

  try {
    await Promise.race([Promise.resolve().then(work), late]);
  } finally {
    clearTimeout(timer);
  }
}

/**
 * An app of modules, said once: its prefix, its texts and problem for every module that gives
 * none, and the codes of the answers no module gives. `M` is the `meta` its hooks read, what the
 * app's `meta` schema makes of an operation's: `defineApp<z.output<typeof meta>>(…)`. Without it
 * a hook reads any `meta`, unchecked.
 *
 *   const app = defineApp<AppMeta>({ prefix: '/api', translate, statusCodes })
 *     .use(cors({ origin: 'https://app.example.com', credentials: true }))
 *     .use(health())
 *     .use(core);
 *
 *   await app.start();
 */
export function defineApp<M = Meta>(options: AppOptions<M> = {}): App<M> {
  const { statusCodes = {}, stopMs = 10_000, requestIdHeader, prefix, outside, ...given } = options;
  // The macros are typed by the app's meta; at run time they are any meta's.
  const inherited = given as Inherited;
  const idHeader = requestIdHeader ?? 'x-request-id';
  const modules: Module<unknown>[] = [];
  const operations: { readonly module: Module<unknown>; readonly bound: Bound }[] = [];
  let router: Router | undefined;
  const started: Module<unknown>[] = [];
  const state = { status: 'idle' as AppStatus };
  let stopping: Promise<void> | undefined;
  let draining: Promise<unknown[]> | undefined;
  // Whether `drain` was asked for, and threw its own errors: `stop` doesn't throw them again.
  let drainAsked = false;
  let hooks = 0;
  const failed: AppHooks['error'][] = [];
  const reported: AppHooks['report'][] = [];

  // Every report a server makes, the app's hooks see, and an unexpected error its `error` hooks
  // too: a hook of its own that fails changes nothing, as the answer is made.
  const report = (one: Report, request: Request) => {
    if (reported.length === 0 && failed.length === 0) {
      return;
    }

    const event = eventOf(request, state);

    see(reported, { ...event, report: one });

    if (one.kind === 'error') {
      see(failed, { ...event, error: one.error });
    }
  };

  const settings: AppSettings = { statusCodes, report };

  // The answers no operation gives: an address none has, an error before one runs (a module's
  // `around` that threw, an adapter's refusal), with the app's texts, problem and codes.
  const own: ServerOptions<unknown> = { ...inherited, ...settings, context: () => ({}) };

  const stopStarted = async (): Promise<unknown[]> => {
    const failures: unknown[] = [];

    for (const module of started.toReversed()) {
      try {
        await within(() => module.stop?.(), module.stopMs ?? stopMs, module.name, 'stop');
      } catch (error) {
        failures.push(error);
      }
    }

    started.length = 0;

    return failures;
  };

  const drainStarted = (): Promise<unknown[]> => {
    draining ??= (async () => {
      state.status = 'stopping';

      const settled = await Promise.allSettled(
        started
          .filter((module) => module.drain)
          .map((module) =>
            within(() => module.drain?.(), module.stopMs ?? stopMs, module.name, 'drain'),
          ),
      );

      return settled.flatMap((one) => (one.status === 'rejected' ? [one.reason] : []));
    })();

    return draining;
  };

  const app: App<M> = {
    get status() {
      return state.status;
    },

    use(module) {
      if (state.status !== 'idle') {
        throw new TypeError(`The app is ${state.status}: modules are added before it starts`);
      }

      if (modules.some((one) => one.name === module.name)) {
        throw new TypeError(`The app has a module "${module.name}" already`);
      }

      const serving = servingOf(module);

      if (serving) {
        const bound = bindModule(serving.context, serving.routes, inherited, settings);

        for (const { entry } of bound) {
          const shared = operations.find(
            (other) => other.module !== module && overlap(other.bound.entry.path, entry.path),
          );

          if (shared) {
            throw new TypeError(
              `${entry.address} of "${module.name}" and ${shared.bound.entry.address} of "${shared.module.name}" may be one address: a path is one module's`,
            );
          }
        }

        operations.push(...bound.map((one) => ({ module, bound: one })));
        router = undefined;
      }

      modules.push(module);

      return app;
    },

    on(event, hook) {
      hooks += 1;

      const name = `on:${event}#${hooks}`;

      if (event === 'error' || event === 'report') {
        if (state.status !== 'idle') {
          throw new TypeError(`The app is ${state.status}: hooks are added before it starts`);
        }

        if (event === 'error') {
          failed.push(hook as AppHooks['error']);
        } else {
          reported.push(hook as AppHooks['report']);
        }

        return app;
      }

      if (event === 'start' || event === 'drain' || event === 'stop') {
        return app.use({ name, [event]: hook as AppHooks['start'] });
      }

      if (event === 'request') {
        const before = hook as AppHooks['request'];

        return app.use({
          name,
          around: async (request, next, current) =>
            answerOf(await before(eventOf(request, current))) ?? next(),
        });
      }

      const after = hook as AppHooks['response'];

      return app.use({
        name,
        around: async (request, next, current) => {
          const began = performance.now();
          const response = await next();
          const ms = Math.round(performance.now() - began);

          return answerOf(await after({ ...eventOf(request, current), response, ms })) ?? response;
        },
      });
    },

    async start() {
      if (state.status !== 'idle') {
        throw new TypeError(`The app is ${state.status}: it starts once`);
      }

      state.status = 'starting';

      for (const module of modules) {
        try {
          await module.start?.();
        } catch (error) {
          const failures = await stopStarted();

          state.status = 'stopped';

          if (failures.length > 0) {
            throw new AggregateError(
              [error, ...failures],
              `The module "${module.name}" didn't start, and some of those started didn't stop`,
              { cause: error },
            );
          }

          throw error;
        }

        started.push(module);
      }

      state.status = 'running';
    },

    async drain() {
      if (state.status === 'starting') {
        throw new TypeError('The app is starting: drain it once it has started');
      }

      if (draining === undefined && state.status !== 'running') {
        return;
      }

      drainAsked = true;

      const failures = await drainStarted();

      if (failures.length > 0) {
        throw new AggregateError(failures, "Some of the app's modules didn't drain");
      }
    },

    stop() {
      if (state.status === 'starting') {
        return Promise.reject(new TypeError('The app is starting: stop it once it has started'));
      }

      if (state.status === 'idle' || state.status === 'stopped') {
        state.status = 'stopped';

        return Promise.resolve();
      }

      stopping ??= (async () => {
        const drained = await drainStarted();
        const failures = [...(drainAsked ? [] : drained), ...(await stopStarted())];

        state.status = 'stopped';

        if (failures.length > 0) {
          throw new AggregateError(failures, "Some of the app's modules didn't stop");
        }
      })();

      return stopping;
    },

    async fetch(request, connection) {
      // 1. The request's id and connection, once for the whole app.
      const headers = new Headers();

      exchange(request, connection, idHeader, headers);

      // 2. Its operation, before anything runs: every hook knows where the request goes.
      router ??= createRouter(
        operations.map((one) => one.bound),
        prefix,
      );

      const found = router.find(request);

      if (found.kind === 'operation') {
        entries.set(request, found.bound.entry);
      }

      // 3. Each module's `around` and hook; 4. the operation, or the app's own 404 or 405.
      return through(request, () =>
        found.kind === 'operation'
          ? runFound(found, request, headers)
          : found.kind === 'outside' && outside
            ? Promise.resolve(outside(request))
            : noOperation(own, found, request, headers),
      );
    },

    async refuse(error, request, connection) {
      exchange(request, connection, idHeader, new Headers());

      // Through the modules as any request: CORS marks its answer, a module's `around` gives
      // its texts the request's context. No operation is looked for.
      return through(request, () => refuse(own, undefined, error, request, new Headers()));
    },
  };

  /**
   * A request through each module's `around` and hook, in the order of `use`, to its answer;
   * then 5. what every answer carries.
   */
  const through = async (request: Request, answer: () => Promise<Response>) => {
    const run = modules.reduceRight<() => Promise<Response>>(
      (next, module) => (module.around ? () => module.around!(request, next, state) : next),
      answer,
    );
    let response: Response;

    try {
      response = await run();
    } catch (error) {
      response = await refuse(own, undefined, error, request, new Headers());
    }

    return withHeaders(response, idHeader, request);
  };

  return app;
}

/** Each hook sees the event; one that fails, at once or later, changes nothing. */
function see<E>(hooks: readonly ((event: E) => void | Promise<void>)[], event: E): void {
  for (const hook of hooks) {
    try {
      void Promise.resolve(hook(event)).catch(() => {});
    } catch {
      // The answer is made: a hook's own error has nowhere to go.
    }
  }
}

/** Every answer of the app: its request's id, and no sniffing of its type. */
function withHeaders(response: Response, idHeader: string, request: Request): Response {
  const id = response.headers.get(idHeader);
  const headers = new Headers(response.headers);

  headers.set('x-content-type-options', 'nosniff');

  if (id === null) {
    // An answer a module made itself (a preflight, `/health`) has no id yet.
    headers.set(idHeader, exchangeOf(request).id);
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
