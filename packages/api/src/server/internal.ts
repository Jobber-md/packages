/*
 * What the app (`/app`) builds on and no other side sees: a module's operations bound with the
 * app's options, one router of them all, and an operation run or a request no operation takes.
 * The app takes the server's internals from here alone; its public names, from the entry.
 */

export { bindModule, operationsOf } from './define.js';
export type { AppSettings, Inherited, RunOptions, StatusCodes } from './options.js';
export { exchange } from './request.js';
export { refuse } from './response.js';
export { createRouter } from './router.js';
export type { Bound, Router } from './router.js';
export { noOperation, runFound } from './server.js';
