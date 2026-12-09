import { defineContracts } from '../contract/contract.js';
import type { Contract, StatusCodes } from '../contract/contract.js';
import type { AnyApi } from '../contract/types.js';
import { serverWith } from '../server/context.js';
import type {
  Connection,
  Context,
  ContextOptions,
  Inherited,
  Routes,
  Server,
} from '../server/context.js';
import { createServer, exchange, exchangeOf, servesPath } from '../server/server.js';

/*
 * An app of modules: each module its API's server, what it starts and stops, and what it wraps
 * every request in. The app owns the process's life (its modules started in order, stopped in
 * reverse, a module that fails to start undoing the rest) and the request (its id, its path to
 * the module that serves it, the answers no module gives).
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
  /** As the app stops, in the reverse order: what `start` opened. */
  readonly stop?: () => void | Promise<void>;
  /** How long `stop` may take before the app goes on without it. Defaults to the app's `stopMs`. */
  readonly stopMs?: number;
  readonly around?: Around;
}

/** A module that serves an API: its context, and a route for each of its operations. */
export interface ModuleInit<A extends AnyApi, Ctx> extends Module {
  /** Its API's context, with no prefix of its own: the app's is its prefix. */
  readonly context: Context<A, Ctx>;
  /** Its routes, written with its context: what their handlers get is what `context` returns. */
  readonly routes: readonly Routes<Contract, NoInfer<Ctx>>[];
}

/** Each module's context and routes, for the app that builds its server. */
const served = new WeakMap<
  Module,
  { context: Context<AnyApi, unknown>; routes: readonly Routes<Contract, unknown>[] }
>();

/**
 * A module that serves an API: the app builds its server, with the app's texts, problem, report
 * and limits where its context gives none.
 *
 *   export const core = defineModule({
 *     name: 'core',
 *     context: coreContext,
 *     routes: [flowRoutes, peopleRoutes],
 *     start: () => db.connect(),
 *     stop: () => db.close(),
 *   });
 */
export function defineModule<const A extends AnyApi, Ctx>(init: ModuleInit<A, Ctx>): Module {
  const { context, routes, ...module } = init;

  served.set(module, {
    context: context as unknown as Context<AnyApi, unknown>,
    routes: routes as unknown as readonly Routes<Contract, unknown>[],
  });

  return module;
}

/** What an app says once, for all its modules and for the answers no module gives. */
export interface AppOptions extends Omit<Inherited, 'prefix'> {
  /** A path the app is served under, cut before matching: `/api`. Its modules have none. */
  readonly prefix?: string;
  /** The codes of the statuses no module answers: an address no module has, a 413 of the adapter. */
  readonly statusCodes?: StatusCodes;
  /** How long a module's `stop` may take. Defaults to 10 s. */
  readonly stopMs?: number;
}

/** An app of modules. */
export interface App {
  /** A module, after those before it. Modules are added before the app starts. */
  use(module: Module): App;
  /**
   * Starts the modules in order. One that fails stops those started, in reverse, and its
   * error is thrown.
   */
  start(): Promise<void>;
  /**
   * Stops the started modules in reverse order, each within its time. A module that fails or
   * takes too long doesn't keep the rest from stopping: their errors are thrown together after.
   */
  stop(): Promise<void>;
  /**
   * Answers a request: the request's id, each module's `around`, and the module whose routes have
   * its path. What the adapter knows of the connection goes with it.
   */
  fetch(request: Request, connection?: Connection): Promise<Response>;
  /** An error before the app's own work (an adapter's 413), answered as the app answers one. */
  refuse(error: unknown, request: Request, connection?: Connection): Promise<Response>;
  readonly status: AppStatus;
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
async function within(work: Promise<void>, ms: number, name: string): Promise<void> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<never>((_, reject) => {
    timer = setTimeout(
      () => reject(new Error(`The module "${name}" didn't stop in ${String(ms)} ms`)),
      ms,
    );
  });

  try {
    await Promise.race([work, late]);
  } finally {
    clearTimeout(timer);
  }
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
  const { statusCodes, stopMs = 10_000, ...inherited } = options;
  const idHeader = options.requestIdHeader ?? 'x-request-id';
  const modules: Module[] = [];
  const servers: { readonly module: Module; readonly server: Server }[] = [];
  const started: Module[] = [];
  const state = { status: 'idle' as AppStatus };
  let stopping: Promise<void> | undefined;

  // The answers no module gives: an address none has, an error before any (a module's
  // `around` that threw, an adapter's refusal). A server of no operations gives them all.
  const outside = createServer(
    { ...(inherited as ContextOptions<unknown>), context: () => ({}) },
    defineContracts([], { statusCodes: statusCodes ?? {} }),
    [],
  );

  const stopStarted = async (): Promise<unknown[]> => {
    const failures: unknown[] = [];

    for (const module of started.toReversed()) {
      try {
        await within(Promise.resolve(module.stop?.()), module.stopMs ?? stopMs, module.name);
      } catch (error) {
        failures.push(error);
      }
    }

    started.length = 0;

    return failures;
  };

  const answer = async (request: Request): Promise<Response> => {
    const { pathname } = new URL(request.url);
    const owner = servers.find(({ server }) => servesPath(server, pathname));

    return (owner?.server ?? outside).fetch(request);
  };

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

      const serving = served.get(module);

      if (serving) {
        const server = serverWith(serving.context, serving.routes, inherited);

        for (const other of servers) {
          for (const entry of server.entries) {
            const shared = other.server.entries.find((one) => overlap(one.path, entry.path));

            if (shared) {
              throw new TypeError(
                `${entry.address} of "${module.name}" and ${shared.address} of "${other.module.name}" may be one address: a path is one module's`,
              );
            }
          }
        }

        servers.push({ module, server });
      }

      modules.push(module);

      return app;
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

    stop() {
      if (state.status === 'starting') {
        return Promise.reject(new TypeError('The app is starting: stop it once it has started'));
      }

      if (state.status === 'idle' || state.status === 'stopped') {
        state.status = 'stopped';

        return Promise.resolve();
      }

      stopping ??= (async () => {
        state.status = 'stopping';

        const failures = await stopStarted();

        state.status = 'stopped';

        if (failures.length > 0) {
          throw new AggregateError(failures, "Some of the app's modules didn't stop");
        }
      })();

      return stopping;
    },

    async fetch(request, connection) {
      // The request's id, once for the whole app: the module's server keeps it.
      exchange(request, connection, idHeader, new Headers());

      const run = modules.reduceRight<() => Promise<Response>>(
        (next, module) => (module.around ? () => module.around!(request, next, state) : next),
        () => answer(request),
      );
      let response: Response;

      try {
        response = await run();
      } catch (error) {
        response = await outside.refuse(error, request);
      }

      return withHeaders(response, idHeader, request);
    },

    refuse(error, request, connection) {
      return outside.refuse(error, request, connection);
    },
  };

  return app;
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
