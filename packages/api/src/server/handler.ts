import type { FormBody, Operation, StreamedForm } from '../contract/contract.js';
import type { OutputOf, Schema } from '../contract/schema.js';
import type { BodyIn, CodesAt, ErrorStatus, PathNames, SuccessStatus } from '../contract/types.js';
import type { RefusalInit } from './options.js';
import type { FormPart } from './upload.js';

/* What a route's handler gets and answers. */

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

/** What a handler gets: what its middleware added (a caller), the request checked by its schemas, and its answers. */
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
