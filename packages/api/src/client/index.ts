/*
 * The client of an API, `@jobber-space/api/client`:
 *
 *   const http = defineClient<typeof api>()({ baseUrl: '/api' });
 *   const result = await http.post('/flows/:flow/publish', { params: { flow }, body });
 *
 *   if (!result.ok) return show(result.error.detail);
 *   result.data;
 *
 * A client is named by the API's type alone, so a page carries no contract and no schema. A call
 * names its method and full path, as the contract writes it. With `validate: api` the client
 * checks each part of a request before it goes and each response by its status's schema.
 *
 * A call gives a result for what the API answers or for a network that fails: plain data a
 * Server Action returns as it is. A client with `throw: true` gives a success's data and throws
 * an `ApiError` for a failure: a query function, a route's loader. A call stopped by its own
 * `signal` rejects with what `fetch` threw. `subscribe` keeps a stream of events open on a
 * client; a page that doesn't import it carries none of it.
 */

export { ApiError, createHref, defineClient } from './client.js';
export type { Client, ClientOf, ClientOptions, Fallback, Href } from './client.js';
export type { ClientCookies, SetCookie } from './cookies.js';
export { subscribe } from './subscribe.js';
export type { Reopen, StreamPathOf, SubscribeInput, SubscribeInputOf } from './subscribe.js';
export type {
  CallInputOf,
  DataOf,
  Failure,
  Invalid,
  NetworkFailure,
  Refused,
  Result,
  ResultOf,
  Success,
  Unanswered,
  Unexpected,
} from './types.js';
