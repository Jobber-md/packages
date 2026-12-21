/*
 * What the app (`/app`) builds on and no other side sees: a module's routes bound with its
 * options, one router of them all, a middleware's step, and an operation run or a request no
 * operation takes. The app takes the server's internals from here alone; its public names, from
 * the entry.
 */

export { join } from '../contract/entries.js';
export type { AppSettings, RunOptions, StatusCodes } from './options.js';
export { perRequest } from './per-request.js';
export { stepOf } from './middleware.js';
export { exchange } from './request.js';
export { refuse } from './response.js';
export { bind, createRouter } from './router.js';
export type { Bound, Route, Router } from './router.js';
export { noOperation, runFound } from './server.js';
export { withHeaders } from './text.js';
