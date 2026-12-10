/*
 * An app of modules, `@jobber-space/api/app`: each module what it starts and stops, what it
 * wraps every request in, and, an `Api`, the contract it answers. The app owns the process's
 * life and the request:
 *
 *   const flows = new Api({ name: 'flows', contract: flowContract })
 *     .use(auth)
 *     .get('/flows', async ({ caller, response }) => response(200, await flowsOf(caller)));
 *
 *   const app = defineApp({ prefix: '/api', translate, problem, statusCodes, common })
 *     .use(cors({ origin: 'https://app.example.com', credentials: true }))
 *     .use(health())
 *     .use(flows)
 *     .use(people);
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
export { Api } from './api.js';
export type { ApiInit, RouteInput, RouteMethod } from './api.js';
export type { AppState, AppStatus, Around, Module } from './module.js';
export { cors, health } from './modules.js';
export type { CorsOptions, HealthOptions } from './modules.js';
