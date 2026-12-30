/*
 * The server's side of an API, `@jobber-space/api/server`, on Node: a module answers a contract, an
 * app joins the modules, and `serve` puts it on `node:http`.
 *
 *   export const auth = middleware(async ({ request }) => ({ caller: await callerOf(request) }));
 *   export const rateLimit = rateLimiter({ store });
 *
 *   export const flows = new Api({ name: 'flows', contract: flowContract })
 *     .use(auth)
 *     .post(
 *       '/flows/:flow/publish',
 *       rateLimit([{ limit: 10, windowMs: 60_000, key: ({ caller }) => caller.id }]),
 *       async ({ params, body, caller, fail, response }) => {
 *         if (!caller.can('flows.publish')) return fail(403, 'flows.publish.forbidden');
 *         return response(200, await publish(params.flow, body));
 *       },
 *     );
 *
 *   const app = defineApp({ prefix: '/api', translate, problem, statusCodes, common })
 *     .use(cors({ origin: 'https://app.example.com', credentials: true }))
 *     .use(health())
 *     .use(flows);
 *
 *   const server = await serve(app, { port: 3000, trustProxy: ['private'] });
 *
 * Every request is checked by its operation's schemas before the handler, and every answer by
 * its status's schema after: what the schema doesn't name never leaves. A refusal carries its
 * code and its text in the caller's language: a `Problem` of RFC 9457, `application/problem+json`.
 * All of it speaks the web's `Request` and `Response`: a test asks `app.fetch(request)`, with no
 * server.
 */

/* A module and its app. */

export { Api } from './api.js';
export type { ApiInit, RouteInput, RouteMethod } from './api.js';
export { defineApp } from './app.js';
export type { App, AppOptions } from './app.js';
export type {
  AppFail,
  AppHooks,
  FailureEvent,
  RequestEvent,
  ReportEvent,
  ResponseEvent,
} from './hooks.js';
export type { AppState, AppStatus, Around, Module } from './module.js';
export { cors, health } from './modules.js';
export type { CorsOptions, HealthOptions } from './modules.js';

/* The app on `node:http`. */

export { requestListener, serve } from './node.js';
export type { ListenerOptions, NodeServer, Served, ServeOptions } from './node.js';
export type { TrustProxy } from './proxy.js';

/* What a route is written with: its middleware, its refusals, its answer. */

export type { Entry } from '../contract/contract.js';
export { Refusal } from './options.js';
export { exchangeOf } from './request.js';
export { defineCookie } from './cookie.js';
export type { Cookie, CookieOptions } from './cookie.js';
export { contentDisposition, duty, events } from './helpers.js';
export type { Duty, Emit, EventSource } from './helpers.js';
export { memoryStore, rateLimiter } from './limits.js';
export type {
  Limit,
  RateLimit,
  RateLimiter,
  RateLimitOptions,
  RateOver,
  RateStore,
  Window,
} from './limits.js';
export { cacheControl, middleware, timeout, wrap } from './middleware.js';
export type { Middleware, MiddlewareInput } from './middleware.js';
export type { FormField, FormFile, FormPart } from './upload.js';
export type { ApiOptions, Connection, Exchange, Limits, RefusalInit, Report } from './options.js';
export type { Handler, HandlerInput, Reply, RequestOf } from './handler.js';
