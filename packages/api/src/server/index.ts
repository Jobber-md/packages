/*
 * The server's side of an API, `@jobber-space/api/server`: what a route's handler gets and
 * answers, the middleware that runs before it (a caller, a rate, a time limit), refusals, and
 * the helpers of an answer. A module of `@jobber-space/api/app` (`new Api({ name, contract })`)
 * writes its routes with them, and answers the web's `Request` with a `Response`.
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
 * Every request is checked by its operation's schemas before the handler, and every answer by
 * its status's schema after: what the schema doesn't name never leaves. A refusal carries its
 * code and its text in the caller's language: a `Problem` of RFC 9457, `application/problem+json`.
 */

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
