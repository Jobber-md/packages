import { isSchema } from './schema.js';
import type { Schema } from './schema.js';

/*
 * An API described once: each operation's method and path, the schemas of what it takes and its
 * responses by status. The server checks requests and its own responses by it, and the client
 * takes it as a type alone, so a page carries none of its schemas.
 *
 *   export const flows = group({
 *     publish: {
 *       method: 'POST',
 *       path: '/flows/:flow/publish',
 *       body: PublishSchema,
 *       responses: { 200: FlowSchema, 409: ConflictSchema },
 *     },
 *   });
 *
 *   export const api = contract({
 *     routes: { flows },
 *     commonResponses: { 400: ProblemSchema, 401: ProblemSchema, 500: ProblemSchema },
 *   });
 */

export const HTTP_METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] as const;

export type HttpMethod = (typeof HTTP_METHODS)[number];

/** JSON known by its type alone: nothing checks it, and nothing of it reaches a bundle. */
export interface Json<T = unknown> {
  readonly kind: 'json';
  /** For TypeScript only: never set. */
  readonly '~type'?: T;
}

/** No body: 204, or a response that says everything with its status. */
export interface NoBody {
  readonly kind: 'none';
}

/** A file: its bytes, a `Blob` on the client. */
export interface Bytes {
  readonly kind: 'bytes';
}

/** A request body sent as `FormData`, an upload: the server's framework reads it. */
export interface FormBody {
  readonly kind: 'form';
}

/** What an event's data is: checked by a schema, or known by its type alone. */
export type EventData = Schema | Json;

export type Events = { readonly [name: string]: EventData };

/** Server-sent events, each `{ event, data }` by its name: read by `@jobber-space/api-contract/stream`. */
export interface EventStream<E extends Events = Events> {
  readonly kind: 'stream';
  readonly events: E;
}

export type ResponseBody = Schema | Json | NoBody | Bytes | EventStream;

export type Responses = { readonly [status: number]: ResponseBody };

export interface Operation {
  readonly method: HttpMethod;
  /** Absolute, a `:name` for a whole segment: `/flows/:flow/publish`. */
  readonly path: `/${string}`;
  /**
   * The path's params, all of them. Without it each is checked by the contract's schema of its
   * name (`params` of `contract()`), and one the contract names none for is a string.
   */
  readonly params?: Schema;
  /** The query, its values as strings: a schema coerces what isn't one. */
  readonly query?: Schema;
  /** The operation's own headers, lowercase; the contract's are checked too. */
  readonly headers?: Schema;
  /** A JSON body, or `formData()` for an upload. */
  readonly body?: Schema | FormBody;
  /** By status; the contract's `commonResponses` are added to them. */
  readonly responses: Responses;
}

/** Schemas of params by name: every path's `:userId` is checked by the one named `userId`. */
export type ParamSchemas = { readonly [name: string]: Schema };

/** Operations by name, and groups of them: `api.routes.flows.publish`. */
export interface Group {
  readonly [name: string]: Operation | Group;
}

export const json = <T>(): Json<T> => ({ kind: 'json' });

export const noBody = (): NoBody => ({ kind: 'none' });

export const bytes = (): Bytes => ({ kind: 'bytes' });

export const formData = (): FormBody => ({ kind: 'form' });

export const stream = <const E extends Events>(events: E): EventStream<E> => ({
  kind: 'stream',
  events,
});

/** Operations as they are written: their methods and statuses keep their literal types. */
export function group<const G extends Group>(operations: G): G {
  return operations;
}

/** One operation of a contract, with all a server or a checking client needs at run time. */
export interface Entry {
  /** Its name in the routes, dotted: `flows.publish`. */
  readonly name: string;
  /** `POST /flows/:flow/publish`. */
  readonly address: string;
  readonly method: HttpMethod;
  readonly path: string;
  readonly params?: Schema;
  /**
   * The contract's schemas of the path's params by name, for an operation without a `params`
   * schema of its own: only the names its path has.
   */
  readonly namedParams?: ParamSchemas;
  readonly query?: Schema;
  /** The contract's header schema, then the operation's: each checks the same headers. */
  readonly headers: readonly Schema[];
  readonly body?: Schema | FormBody;
  /** The operation's responses over the common ones. */
  readonly responses: Responses;
}

export interface Contract<
  R extends Group = Group,
  C extends Responses = Responses,
  H extends Schema | undefined = Schema | undefined,
  P extends ParamSchemas = ParamSchemas,
> {
  readonly routes: R;
  readonly commonResponses: C;
  readonly headers: H;
  readonly params: P;
  /** Every operation by its address. */
  readonly operations: { readonly [address: string]: Entry };
}

export interface ContractInit<
  R extends Group,
  C extends Responses,
  H extends Schema | undefined,
  P extends ParamSchemas,
> {
  readonly routes: R;
  /** Responses every operation may give, an error's above all; an operation's own status wins. */
  readonly commonResponses?: C;
  /** Headers every operation takes, lowercase: the language, a tenant. */
  readonly headers?: H;
  /**
   * Schemas of the paths' params by name, for every operation without a `params` schema of its
   * own: `{ userId: z.uuid() }` checks the `:userId` of each path.
   */
  readonly params?: P;
}

/**
 * The contract: its routes as written, and every operation by its address. Two operations at
 * one address, or a path that isn't absolute, throw here, as the module loads.
 */
export function contract<
  const R extends Group,
  const C extends Responses = Record<never, never>,
  H extends Schema | undefined = undefined,
  const P extends ParamSchemas = Record<never, never>,
>(init: ContractInit<R, C, H, P>): Contract<R, C, H, P> {
  const commonResponses = (init.commonResponses ?? {}) as C;
  const headers = init.headers as H;
  const params = (init.params ?? {}) as P;
  const operations: Record<string, Entry> = {};

  const visit = (routes: Group, prefix: string) => {
    for (const [name, value] of Object.entries(routes)) {
      const dotted = prefix + name;

      if (!isOperation(value)) {
        visit(value, `${dotted}.`);
        continue;
      }

      if (!value.path.startsWith('/')) {
        throw new TypeError(`${dotted}: the path "${value.path}" isn't absolute`);
      }

      const address = `${value.method} ${value.path}`;
      const taken = operations[address];

      if (taken) {
        throw new TypeError(`${dotted} and ${taken.name} are both ${address}`);
      }

      const named = value.params ? {} : namedParams(value.path, params);

      operations[address] = {
        name: dotted,
        address,
        method: value.method,
        path: value.path,
        ...(value.params && { params: value.params }),
        ...(Object.keys(named).length > 0 && { namedParams: named }),
        ...(value.query && { query: value.query }),
        headers: [headers, value.headers].filter(isSchema),
        ...(value.body && { body: value.body }),
        responses: { ...commonResponses, ...value.responses },
      };
    }
  };

  visit(init.routes, '');

  return { routes: init.routes, commonResponses, headers, params, operations };
}

/** The contract's schemas of the params a path names. */
function namedParams(path: string, params: ParamSchemas): ParamSchemas {
  const named: Record<string, Schema> = {};

  for (const [, name] of path.matchAll(/:([^/]+)/g)) {
    const schema = name === undefined ? undefined : params[name];

    if (name !== undefined && schema) {
      named[name] = schema;
    }
  }

  return named;
}

function isOperation(value: Operation | Group): value is Operation {
  return (
    typeof value['method'] === 'string' &&
    typeof value['path'] === 'string' &&
    typeof value['responses'] === 'object'
  );
}

/** The marker of a body, or `undefined` for a schema. */
export function bodyKind(
  body: ResponseBody | FormBody,
): 'json' | 'none' | 'bytes' | 'form' | 'stream' | undefined {
  return isSchema(body) ? undefined : body.kind;
}
