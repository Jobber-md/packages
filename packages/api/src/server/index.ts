/*
 * The server's side of an API, `@jobber-space/api/server`: a server says once, over its API, its
 * options and its macros (what a route may ask of it: a caller, a rate, a time limit); the routes
 * are written a resource at a time, by method and full path, against its contract, each with the
 * options its macros take. A module of `@jobber-space/api/app` serves them, and answers the
 * web's `Request` with a `Response`.
 *
 *   const server = defineServer(api, { translate })
 *     .macro('auth', { default: 'person', derive: async (access: Access, { request }) => ({ caller: … }) })
 *     .macro('rateLimit', rateLimit());
 *
 *   export const flowRoutes = server
 *     .routes(flows)
 *     .post('/flows/:flow/publish', { rateLimit: [{ limit: 10, windowMs: 60_000, key: ({ caller }) => caller.id }] },
 *       async ({ params, body, caller, fail, response }) => {
 *         if (!caller.can('flows.publish')) return fail(403, 'flows.publish.forbidden');
 *         return response(200, await publish(params.flow, body));
 *       });
 *
 *   export const core = defineModule({ name: 'core', server, routes: [flowRoutes, peopleRoutes] });
 *
 * Every request is checked by its operation's schemas before the handler, and every answer by
 * its status's schema after: what the schema doesn't name never leaves. A refusal carries its
 * code and its text in the caller's language: a `Problem` of RFC 9457, `application/problem+json`.
 */

export type { Entry } from '../contract/contract.js';
export { defineServer } from './define.js';
export type { MacroInit, Server } from './define.js';
export { Refusal } from './options.js';
export { Routes } from './routes.js';
export { exchangeOf } from './request.js';
export { defineCookie } from './cookie.js';
export type { Cookie, CookieOptions } from './cookie.js';
export { contentDisposition, duty, events } from './helpers.js';
export type { Duty, Emit, EventSource } from './helpers.js';
export { memoryStore, rateLimit } from './limits.js';
export type {
  Limit,
  RateLimit,
  RateLimitOptions,
  RateLimits,
  RateOver,
  RateStore,
  Window,
} from './limits.js';
export { cacheControl, timeout } from './macros.js';
export type { BaseInput, ByInput, CheckedInput, Macro, MacroAt, Macros } from './macros.js';
export type { FormField, FormFile, FormPart } from './upload.js';
export type {
  Connection,
  Exchange,
  Limits,
  RefusalInit,
  Report,
  ServerOptions,
} from './options.js';
export type { Handler, HandlerInput, Reply, RequestOf } from './routes.js';
