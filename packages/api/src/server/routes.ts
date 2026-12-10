import type {
  Contract,
  FormBody,
  HttpMethod,
  Operation,
  StreamedForm,
} from '../contract/contract.js';
import type { OutputOf, Schema } from '../contract/schema.js';
import type { BodyIn, CodesAt, ErrorStatus, PathNames, SuccessStatus } from '../contract/types.js';
import type { Added, Macros, OptionFlags, RouteOptions } from './macros.js';
import type { RefusalInit } from './options.js';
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

/** What a handler gets: what its macros added (a caller), the request checked by its schemas, and its answers. */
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

/** A route as the server keeps it: its operation, its options, its handler. */
export interface Route {
  readonly operation: Operation;
  readonly options: Readonly<Record<string, unknown>>;
  readonly handle: (input: never) => Reply | Promise<Reply>;
}

type OpAt<C extends Contract, M extends HttpMethod, P> = Extract<
  C[number],
  { readonly method: M; readonly path: P }
>;

type PathAt<C extends Contract, M extends HttpMethod> = Extract<
  C[number],
  { readonly method: M }
>['path'];

/** A route's handler: what the macros that run there add, beside the request and its answers. */
type HandlerAt<C extends Contract, Ms extends Macros, M extends HttpMethod, P, O> = NoInfer<
  Handler<OpAt<C, M, P>, Added<Ms, O>>
>;

/** The routes of a resource, for the server alone: what the app holds is the `Routes`. */
let routesOf: (routes: Routes<Contract, Macros>) => {
  readonly server: object;
  readonly list: readonly Route[];
};

/** A resource's routes: each operation of its contract, by its method and full path. */
export class Routes<C extends Contract, Ms extends Macros> {
  /**
   * For TypeScript only: a module takes routes by the macros their handlers were written for, or
   * a server that gives more, never another's; of any of its contracts.
   */
  declare readonly '~macros': (macros: Ms) => void;

  readonly #contract: C;
  readonly #server: object;
  readonly #names: ReadonlySet<string>;
  readonly #list: Route[] = [];

  static {
    routesOf = (routes) => ({ server: routes.#server, list: routes.#list });
  }

  /*
   * A route by its method: its path, the options its macros take (none, or `{}`), its handler,
   * which gets what the macros that run there add: one on by default, unless the options say
   * `false` under its name, and one they give a value. Methods, not properties: routes of one
   * contract are routes of any, as a module takes them.
   */

  get<const P extends PathAt<C, 'GET'>>(path: P, handle: HandlerAt<C, Ms, 'GET', P, object>): this;
  get<const P extends PathAt<C, 'GET'>, const O extends OptionFlags<Ms> = object>(
    path: P,
    options: RouteOptions<Ms, OpAt<C, 'GET', P>, O>,
    handle: HandlerAt<C, Ms, 'GET', P, O>,
  ): this;
  get(path: string, ...rest: unknown[]): this {
    return this.#add('GET', path, rest);
  }

  post<const P extends PathAt<C, 'POST'>>(
    path: P,
    handle: HandlerAt<C, Ms, 'POST', P, object>,
  ): this;
  post<const P extends PathAt<C, 'POST'>, const O extends OptionFlags<Ms> = object>(
    path: P,
    options: RouteOptions<Ms, OpAt<C, 'POST', P>, O>,
    handle: HandlerAt<C, Ms, 'POST', P, O>,
  ): this;
  post(path: string, ...rest: unknown[]): this {
    return this.#add('POST', path, rest);
  }

  put<const P extends PathAt<C, 'PUT'>>(path: P, handle: HandlerAt<C, Ms, 'PUT', P, object>): this;
  put<const P extends PathAt<C, 'PUT'>, const O extends OptionFlags<Ms> = object>(
    path: P,
    options: RouteOptions<Ms, OpAt<C, 'PUT', P>, O>,
    handle: HandlerAt<C, Ms, 'PUT', P, O>,
  ): this;
  put(path: string, ...rest: unknown[]): this {
    return this.#add('PUT', path, rest);
  }

  patch<const P extends PathAt<C, 'PATCH'>>(
    path: P,
    handle: HandlerAt<C, Ms, 'PATCH', P, object>,
  ): this;
  patch<const P extends PathAt<C, 'PATCH'>, const O extends OptionFlags<Ms> = object>(
    path: P,
    options: RouteOptions<Ms, OpAt<C, 'PATCH', P>, O>,
    handle: HandlerAt<C, Ms, 'PATCH', P, O>,
  ): this;
  patch(path: string, ...rest: unknown[]): this {
    return this.#add('PATCH', path, rest);
  }

  delete<const P extends PathAt<C, 'DELETE'>>(
    path: P,
    handle: HandlerAt<C, Ms, 'DELETE', P, object>,
  ): this;
  delete<const P extends PathAt<C, 'DELETE'>, const O extends OptionFlags<Ms> = object>(
    path: P,
    options: RouteOptions<Ms, OpAt<C, 'DELETE', P>, O>,
    handle: HandlerAt<C, Ms, 'DELETE', P, O>,
  ): this;
  delete(path: string, ...rest: unknown[]): this {
    return this.#add('DELETE', path, rest);
  }

  /** A server's routes of a contract; `names` are its macros', the options' keys a route may give. */
  constructor(contract: C, server: object, names: Iterable<string>) {
    this.#contract = contract;
    this.#server = server;
    this.#names = new Set(names);
  }

  #add(method: HttpMethod, path: string, rest: readonly unknown[]): this {
    const operation = this.#contract.find((one) => one.method === method && one.path === path);

    if (!operation) {
      throw new TypeError(`${method} ${path} isn't in the contract`);
    }

    const [options, handle] = (rest.length === 1 ? [{}, rest[0]] : rest) as [
      Readonly<Record<string, unknown>>,
      Route['handle'],
    ];
    const unknown = Object.keys(options).filter((name) => !this.#names.has(name));

    if (unknown.length > 0) {
      throw new TypeError(
        `${method} ${path} names ${unknown.join(', ')}, which its server has no macro of`,
      );
    }

    this.#list.push({ operation, options, handle });

    return this;
  }
}

export { routesOf };
