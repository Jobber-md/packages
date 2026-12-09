/*
 * The server's side of an API, `@jobber-space/api/server`, after Zodios's context: the app says
 * once, over its API, what every request gets (its context, which may refuse it); the routes are
 * written a resource at a time, by method and full path, against its contract. A module of
 * `@jobber-space/api/app` serves them, and answers the web's `Request` with a `Response`.
 *
 *   const context = defineContext(api, { context: (request, entry) => ({ access: … }), translate });
 *
 *   export const flowRoutes = context
 *     .routes(flows)
 *     .post('/flows/:flow/publish', async ({ params, body, access, fail, response }) => {
 *       if (!access.can('flows.publish')) return fail(403, 'flows.publish.forbidden');
 *       return response(200, await publish(params.flow, body));
 *     });
 *
 *   export const core = defineModule({ name: 'core', context, routes: [flowRoutes, peopleRoutes] });
 *
 * Every request is checked by its operation's schemas before the handler, and every answer by
 * its status's schema after: what the schema doesn't name never leaves. A refusal carries its
 * code and its text in the caller's language: a `Problem` of RFC 9457, `application/problem+json`.
 */

export type { Entry } from '../contract/contract.js';
export { defineContext, Refusal } from './context.js';
export { Routes } from './routes.js';
export { exchangeOf } from './request.js';
export { contentDisposition, duty, events } from './helpers.js';
export type { Duty, Emit, EventSource } from './helpers.js';
export { memoryStore, rateLimiter } from './limits.js';
export { cacheControl, rateLimit, timeout } from './macros.js';
export type { Macro, MacroInput, MacroRateRule, Macros, RateRules } from './macros.js';
export type {
  Limit,
  RateLimiter,
  RateLimiterOptions,
  RateOver,
  RateRule,
  RateStore,
  Window,
} from './limits.js';
export type { FormField, FormFile, FormPart } from './upload.js';
export type {
  Connection,
  Context,
  ContextOptions,
  Exchange,
  Limits,
  RefusalInit,
  Report,
} from './context.js';
export type { Handler, HandlerInput, Reply, RequestOf } from './routes.js';
