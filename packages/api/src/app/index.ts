/*
 * An app of modules, `@jobber-space/api/app`: each module its API's server, what it starts and
 * stops, and what it wraps every request in. The app owns the process's life and the request:
 *
 *   const core = defineModule({ name: 'core', context: coreContext, routes, start, stop });
 *
 *   const app = defineApp({ prefix: '/api', translate, problem, statusCodes })
 *     .use(cors({ origin: 'https://app.example.com', credentials: true }))
 *     .use(health())
 *     .use(core)
 *     .use(billing(core));
 *
 *   await app.start();
 *   const answer = await app.fetch(request, { ip, host });
 *   await app.stop();
 *
 * It speaks the web's `Request` and `Response` too: a runtime adapts to `app.fetch`.
 */

export { defineApp } from './app.js';
export type {
  App,
  AppFail,
  AppHooks,
  AppOptions,
  FailureEvent,
  RequestEvent,
  ReportEvent,
  ResponseEvent,
} from './app.js';
export { defineModule } from './module.js';
export type { AppState, AppStatus, Around, Module, ModuleInit } from './module.js';
export { cors, health } from './modules.js';
export type { CorsOptions, HealthOptions } from './modules.js';
