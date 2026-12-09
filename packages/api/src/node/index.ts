/*
 * An app on Node, `@jobber-space/api/node`: `node:http` for an app that speaks the web's
 * `Request` and `Response`, as `@hono/node-server` is for Hono's.
 *
 *   const server = await serve(app, { port: 3000, trustProxy: ['private'] });
 *
 * It starts the app, listens, and on `SIGTERM` takes no more requests, waits for those under way
 * and stops the app. A server of the app's own takes `requestListener(app, { trustProxy })`.
 */

export { requestListener, serve } from './node.js';
export type { ListenerOptions, NodeServer, Served, ServeOptions } from './node.js';
export type { TrustProxy } from './proxy.js';
