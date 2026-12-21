import type { Contract, HttpMethod, Operation } from '../contract/contract.js';
import type { Handler, RequestOf } from './handler.js';
import { stepOf } from './middleware.js';
import type { Middleware, MiddlewareInput } from './middleware.js';
import type { Around, Module } from './module.js';
import type { ApiOptions } from './options.js';
import type { Route } from './router.js';

/*
 * A module that serves its contract, as a Hono app is written: `new Api({ name, contract })`,
 * its middleware with `.use`, each operation's route by its method and full path. The app joins
 * it with `.use(module)`.
 */

/** What a module is made with: its name, its contract, its life, its options over the app's. */
export interface ApiInit<C extends Contract> extends ApiOptions {
  /** Unique in its app: what its errors are named by. */
  readonly name: string;
  /** The operations it answers, every one: a route for each. */
  readonly contract: C;
  readonly start?: NonNullable<Module['start']>;
  readonly drain?: NonNullable<Module['drain']>;
  readonly stop?: NonNullable<Module['stop']>;
  readonly stopMs?: number;
  readonly around?: Around;
}

type OpAt<C extends Contract, M extends HttpMethod, P> = Extract<
  C[number],
  { readonly method: M; readonly path: P }
>;

type PathAt<C extends Contract, M extends HttpMethod> = Extract<
  C[number],
  { readonly method: M }
>['path'];

/** What a route's own middleware gets: what every middleware does, the module's additions, its checked parts. */
export type RouteInput<Op extends Operation, Ctx> = MiddlewareInput & Ctx & RequestOf<Op>;

/**
 * A route by its method: its full path, the contract's, then its own middleware (up to three),
 * then its handler, which gets what the module's and its own middleware added.
 */
export interface RouteMethod<C extends Contract, Ctx extends object, M extends HttpMethod, Self> {
  <const P extends PathAt<C, M>>(path: P, handle: Handler<OpAt<C, M, P>, Ctx>): Self;
  <const P extends PathAt<C, M>, A extends object>(
    path: P,
    first: Middleware<RouteInput<OpAt<C, M, P>, Ctx>, A>,
    handle: Handler<OpAt<C, M, P>, Ctx & A>,
  ): Self;
  <const P extends PathAt<C, M>, A extends object, B extends object>(
    path: P,
    first: Middleware<RouteInput<OpAt<C, M, P>, Ctx>, A>,
    second: Middleware<RouteInput<OpAt<C, M, P>, Ctx & A>, B>,
    handle: Handler<OpAt<C, M, P>, Ctx & A & B>,
  ): Self;
  <const P extends PathAt<C, M>, A extends object, B extends object, D extends object>(
    path: P,
    first: Middleware<RouteInput<OpAt<C, M, P>, Ctx>, A>,
    second: Middleware<RouteInput<OpAt<C, M, P>, Ctx & A>, B>,
    third: Middleware<RouteInput<OpAt<C, M, P>, Ctx & A & B>, D>,
    handle: Handler<OpAt<C, M, P>, Ctx & A & B & D>,
  ): Self;
}

/** A module's parts, for the app that joins it: its contract, its options, its routes. */
let partsOf: (api: Api<Contract>) => {
  readonly contract: Contract;
  readonly options: ApiOptions;
  readonly routes: readonly Route[];
};

/**
 * A module that answers its contract: every operation of it has a route when the app joins it.
 * `.use(m)` runs `m` at every route written after it, before the request's parts are checked,
 * and adds what it adds to their input; a route's own middleware, given before its handler, runs
 * once they are.
 *
 *   export const tests = new Api({ name: 'tests', contract: testContract })
 *     .use(auth)
 *     .get('/tests', async ({ query, caller, response }) => response(200, await listTests(caller, query)))
 *     .post('/tests', rateLimit([{ limit: 20, windowMs: 60_000 }]), async ({ body, response }) =>
 *       response(201, await addTest(body)),
 *     );
 */
export class Api<const C extends Contract, Ctx extends object = object> implements Module {
  readonly name: string;
  readonly start?: NonNullable<Module['start']>;
  readonly drain?: NonNullable<Module['drain']>;
  readonly stop?: NonNullable<Module['stop']>;
  readonly stopMs?: number;
  readonly around?: Around;

  declare readonly get: RouteMethod<C, Ctx, 'GET', this>;
  declare readonly post: RouteMethod<C, Ctx, 'POST', this>;
  declare readonly put: RouteMethod<C, Ctx, 'PUT', this>;
  declare readonly patch: RouteMethod<C, Ctx, 'PATCH', this>;
  declare readonly delete: RouteMethod<C, Ctx, 'DELETE', this>;

  readonly #contract: C;
  readonly #options: ApiOptions;
  readonly #before: ReturnType<typeof stepOf>[] = [];
  readonly #routes = new Map<Operation, Route>();

  static {
    partsOf = (api) => ({
      contract: api.#contract,
      options: api.#options,
      routes: [...api.#routes.values()],
    });
  }

  constructor(init: ApiInit<C>) {
    const { name, contract, start, drain, stop, stopMs, around, ...options } = init;

    this.name = name;
    this.#contract = contract;
    this.#options = options;

    if (start) {
      this.start = start;
    }

    if (drain) {
      this.drain = drain;
    }

    if (stop) {
      this.stop = stop;
    }

    if (stopMs !== undefined) {
      this.stopMs = stopMs;
    }

    if (around) {
      this.around = around;
    }

    const route =
      (method: HttpMethod) =>
      (path: string, ...rest: unknown[]) =>
        this.#add(method, path, rest);

    this.get = route('GET');
    this.post = route('POST') as never;
    this.put = route('PUT') as never;
    this.patch = route('PATCH') as never;
    this.delete = route('DELETE') as never;
  }

  /** A middleware at every route written after this: what it adds, their handlers get. */
  use<Out extends object>(middleware: Middleware<Ctx & MiddlewareInput, Out>): Api<C, Ctx & Out> {
    this.#before.push(stepOf(middleware));

    return this as never;
  }

  #add(method: HttpMethod, path: string, rest: readonly unknown[]): this {
    const operation = this.#contract.find((one) => one.method === method && one.path === path);

    if (!operation) {
      throw new TypeError(`${method} ${path} isn't in the contract of "${this.name}"`);
    }

    if (this.#routes.has(operation)) {
      throw new TypeError(`${method} ${path} has two routes in "${this.name}"`);
    }

    const handle = rest.at(-1);

    if (typeof handle !== 'function') {
      throw new TypeError(`${method} ${path}: a route ends with its handler`);
    }

    this.#routes.set(operation, {
      operation,
      before: [...this.#before],
      after: rest.slice(0, -1).map((one) => stepOf(one as Middleware)),
      handle: handle as Route['handle'],
    });

    return this;
  }
}

export { partsOf };
