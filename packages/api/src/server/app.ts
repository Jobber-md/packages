import type { Contract } from '../contract/contract.js';
import { join } from '../contract/entries.js';
import { Api, partsOf } from './api.js';
import { entries, eventOf, hookModule, see } from './hooks.js';
import type { AppHooks, ModuleHook } from './hooks.js';
import { lifecycle } from './lifecycle.js';
import { isSpent, withHeaders } from './light-response.js';
import type { AppStatus, Module } from './module.js';
import type {
  ApiOptions,
  Connection,
  Report,
  AppSettings,
  RunOptions,
  StatusCodes,
} from './options.js';
import { refuse } from './refusal.js';
import { exchangeOf, exchange } from './request.js';
import { bind, createRouter, shareAnAddress } from './router.js';
import type { Bound, Router } from './router.js';
import { noOperation, runFound } from './server.js';

/*
 * An app of modules: each module its API's server, what it starts and stops, and what it wraps
 * every request in. The app owns the process's life (its modules started in order, stopped in
 * reverse, a module that fails to start undoing the rest) and the request (its id, its path to
 * the module that serves it, the answers no module gives).
 */

/**
 * What an app says once, for all its modules and for the answers no module gives: a module's
 * own options (`new Api({ … })`) are over these.
 */
export interface AppOptions extends ApiOptions {
  /** A path the app is served under, cut before matching: `/api`. Its modules have none. */
  readonly prefix?: string;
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

/** An app of modules. */
export interface App {
  /** A module, after those before it. Modules are added before the app starts. */
  use(module: Module): App;
  /**
   * A hook: `request`, `response`, `start`, `drain` and `stop` are each a module at this place in the
   * chain; `error` and `report` see every unexpected error and every report of the app's
   * requests, wherever they are hooked.
   *
   *   app.use(core).on('response', ({ id, response, ms }) => log.info({ id, status: response.status, ms }))
   */
  on<E extends keyof AppHooks>(event: E, hook: AppHooks[E]): App;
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

/**
 * An app of modules, said once: its prefix, its texts and problem for every module that gives
 * none, and the codes of the answers no module gives.
 *
 *   const app = defineApp({ prefix: '/api', translate, statusCodes })
 *     .use(cors({ origin: 'https://app.example.com', credentials: true }))
 *     .use(health())
 *     .use(core);
 *
 *   await app.start();
 */
export function defineApp(options: AppOptions = {}): App {
  const { statusCodes = {}, stopMs = 10_000, requestIdHeader, prefix, ...given } = options;
  const inherited: ApiOptions = given;
  const idHeader = requestIdHeader ?? 'x-request-id';
  const modules: Module[] = [];
  const operations: { readonly module: Module; readonly bound: Bound }[] = [];
  let router: Router | undefined;
  const life = lifecycle(modules, stopMs);
  const { state } = life;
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
  const own: RunOptions = { ...inherited, ...settings };

  const app: App = {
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

      if (module instanceof Api) {
        const bound = joined(module);

        for (const { entry } of bound) {
          const shared = operations.find(
            (other) => other.module !== module && shareAnAddress(other.bound.entry, entry),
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

      return app.use(hookModule(name, event, hook as AppHooks[ModuleHook]));
    },

    start: () => life.start(),
    drain: () => life.drain(),
    stop: () => life.stop(),

    async fetch(request, connection) {
      // 1. The request's id and connection, once for the whole app.
      const headers = new Headers(NO_SNIFFING);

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
   * A module's routes bound: its contract's entries, with its common errors or the app's, and its
   * options over the app's.
   */
  const joined = (module: Api<Contract>): Bound[] => {
    const { contract, options: moduleOptions, routes } = partsOf(module);
    const run: RunOptions = { ...inherited, ...defined(moduleOptions), ...settings };
    const joinedApi = join([contract], { common: run.common ?? {} });
    const byOperation = contract.map((operation) => ({
      operation,
      entry: joinedApi.operations[`${operation.method} ${operation.path}`]!,
    }));

    return bind(run, byOperation, routes);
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

      if (isSpent(response)) {
        throw new TypeError(
          "An answer's body was read before it was sent: read `response.clone()`, or answer with a new `Response`",
        );
      }
    } catch (error) {
      response = await refuse(own, undefined, error, request, new Headers());
    }

    return marked(response, idHeader, request);
  };

  return app;
}

/** What every answer carries beside its request's id: a browser doesn't guess its type. */
const NO_SNIFFING = { 'x-content-type-options': 'nosniff' };

/**
 * Every answer of the app: its request's id, and no sniffing of its type. An operation's has both
 * from its start; one a module made itself (a preflight, `/health`) is copied with them, as it may
 * be kept for the next request, or a fetched one, whose headers nothing can change.
 */
function marked(response: Response, idHeader: string, request: Request): Response {
  const id = response.headers.get(idHeader);

  if (id !== null && response.headers.get('x-content-type-options') === 'nosniff') {
    return response;
  }

  const headers = new Headers(response.headers);

  headers.set('x-content-type-options', 'nosniff');

  if (id === null) {
    headers.set(idHeader, exchangeOf(request).id);
  }

  return withHeaders(response, headers);
}

/** Options given, without those left `undefined`: a module's don't hide the app's. */
function defined(options: ApiOptions): ApiOptions {
  return Object.fromEntries(Object.entries(options).filter(([, value]) => value !== undefined));
}
