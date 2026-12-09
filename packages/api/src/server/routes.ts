import type {
  Contract,
  FormBody,
  HttpMethod,
  Operation,
  StreamedForm,
} from '../contract/contract.js';
import type { OutputOf, Schema } from '../contract/schema.js';
import type { BodyIn, CodesAt, ErrorStatus, PathNames, SuccessStatus } from '../contract/types.js';
import type { RefusalInit } from './context.js';
import type { FormPart } from './upload.js';

/*
 * The routes an app writes a resource at a time against its contract, and what each handler
 * gets and answers.
 */

/* A handler. */

type Output<S, Otherwise> = S extends Schema ? OutputOf<S> : Otherwise;

/** What a handler gets once the request passed: each part's schema output. */
export interface RequestOf<O extends Operation> {
  readonly params: Output<O['params'], { readonly [K in PathNames<O['path']>]: string }>;
  readonly query: Output<O['query'], undefined>;
  readonly headers: Output<O['headers'], undefined>;
  readonly body: O['body'] extends StreamedForm
    ? AsyncIterable<FormPart>
    : O['body'] extends FormBody
      ? FormData
      : Output<O['body'], undefined>;
}

declare const answered: unique symbol;

/** What a handler answers: made only by its `response`, so only with a status its operation has. */
export interface Reply<S extends number = number> {
  readonly status: S;
  readonly body: unknown;
  readonly [answered]: true;
}

type Respond<O extends Operation> = <const S extends SuccessStatus<O['response']>>(
  status: S,
  ...body: O['response'][S] extends null ? [] : [body: BodyIn<O['response'][S]>]
) => Reply<S>;

type Fail<O extends Operation> = <const S extends ErrorStatus<O['response']>>(
  status: S,
  code: CodesAt<O['response'], S>,
  more?: Omit<RefusalInit, 'status' | 'code'>,
) => never;

/** What a handler gets: the app's context, the request checked by its schemas, and its answers. */
export type HandlerInput<O extends Operation, Ctx> = Ctx &
  RequestOf<O> & {
    readonly request: Request;
    /** The answer's headers: a cookie, a cache rule, a file's name. */
    readonly responseHeaders: Headers;
    /** A success the operation declares, with its body. */
    readonly response: Respond<O>;
    /** An error the operation declares, by its status and code: thrown, so `return fail(…)`. */
    readonly fail: Fail<O>;
  };

export type Handler<O extends Operation, Ctx> = (
  input: HandlerInput<O, Ctx>,
) => Reply<SuccessStatus<O['response']>> | Promise<Reply<SuccessStatus<O['response']>>>;

/* A resource's routes. */

export interface Route {
  readonly operation: Operation;
  readonly handle: (input: never) => Reply | Promise<Reply>;
}

type Method<C extends Contract, Ctx, M extends HttpMethod> = <
  const P extends Extract<C[number], { readonly method: M }>['path'],
>(
  path: P,
  handle: NoInfer<Handler<Extract<C[number], { readonly method: M; readonly path: P }>, Ctx>>,
) => Routes<C, Ctx>;

/** The routes of a resource, for the server alone: what the app holds is the `Routes`. */
let routesOf: <Ctx>(routes: Routes<Contract, Ctx>) => readonly Route[];

/** A resource's routes: each operation of its contract, by its method and full path. */
export class Routes<C extends Contract, Ctx> {
  /**
   * For TypeScript only: routes take the context their handlers were written for, or one that
   * gives more, never another.
   */
  declare readonly '~context'?: (ctx: Ctx) => void;

  readonly #contract: C;
  readonly #list: Route[] = [];

  static {
    routesOf = (routes) => routes.#list;
  }

  readonly get: Method<C, Ctx, 'GET'> = (path, handle) => this.#add('GET', path, handle);
  readonly post: Method<C, Ctx, 'POST'> = (path, handle) => this.#add('POST', path, handle);
  readonly put: Method<C, Ctx, 'PUT'> = (path, handle) => this.#add('PUT', path, handle);
  readonly patch: Method<C, Ctx, 'PATCH'> = (path, handle) => this.#add('PATCH', path, handle);
  readonly delete: Method<C, Ctx, 'DELETE'> = (path, handle) => this.#add('DELETE', path, handle);

  constructor(contract: C) {
    this.#contract = contract;
  }

  #add(method: HttpMethod, path: string, handle: Route['handle']): this {
    const operation = this.#contract.find((one) => one.method === method && one.path === path);

    if (!operation) {
      throw new TypeError(`${method} ${path} isn't in the contract`);
    }

    this.#list.push({ operation, handle });

    return this;
  }
}

export { routesOf };
