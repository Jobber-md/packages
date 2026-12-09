/*
 * The server's side of an API, `@jobber-space/api/server`, after Zodios's context: the app says
 * once, over its API, what every request gets (its context, which may refuse it) and what runs
 * after each handler; the routes are written a resource at a time, by method and full path,
 * against its contract. It answers the web's `Request` with a `Response`: a framework, or
 * `node:http`, adapts to it.
 *
 *   const app = defineContext(api, { context: (request, entry) => ({ access: … }), translate });
 *
 *   export const flowRoutes = app
 *     .routes(flows)
 *     .post('/flows/:flow/publish', async ({ params, body, access, fail, response }) => {
 *       if (!access.can('flows.publish')) return fail(403, 'flows.publish.forbidden');
 *       return response(200, await publish(params.flow, body));
 *     });
 *
 *   const server = app.server([flowRoutes, peopleRoutes]);
 *   const answer = await server.fetch(request);
 *
 * Every request is checked by its operation's schemas before the handler, and every answer by
 * its status's schema after: what the schema doesn't name never leaves. A refusal carries its
 * code and its text in the caller's language: a `Problem` of RFC 9457, `application/problem+json`.
 */

export type { Entry } from '../contract/contract.js';
export { defineContext, Refusal, Routes } from './context.js';
export { exchangeOf } from './server.js';
export { contentDisposition, duty, events, file } from './helpers.js';
export type { Emit, EventSource, FileOptions } from './helpers.js';
export { ipKey, memoryStore, rateLimiter } from './limits.js';
export type { Limit, RateLimiter, RateRule, RateStore, Window } from './limits.js';
export type {
  Connection,
  Context,
  ContextOptions,
  Exchange,
  Handler,
  HandlerInput,
  Limits,
  RefusalInit,
  Reply,
  Report,
  RequestOf,
  Server,
} from './context.js';
