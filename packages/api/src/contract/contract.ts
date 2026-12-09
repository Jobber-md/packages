import { checkNow, isSchema } from './schema.js';
import type { InputOf, OutputOf, Schema } from './schema.js';

/*
 * An API described once, a resource at a time: each operation's method and full path, the
 * schemas of what it takes, and every answer it gives by status. A success is its body; an error
 * is its code, which is also the key of its text in the app's languages.
 *
 *   export const flows = defineContract([
 *     {
 *       method: 'POST',
 *       path: '/flows/:flow/publish',
 *       body: PublishSchema,
 *       response: {
 *         200: FlowSchema,
 *         403: 'flows.publish.forbidden',
 *         409: ['flows.publish.draft-empty', 'flows.closed'],
 *       },
 *     },
 *   ]);
 *
 *   export const api = defineContracts([flows, people], {
 *     common: { 400: 'errors.validation', 401: 'errors.session-required' },
 *   });
 *
 * An app that says more of its operations than HTTP gives its schema of that once, and writes
 * its contracts with what it gets back: `export const { defineContract, defineContracts } =
 * defineMeta(MetaSchema)`.
 */

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

/* What a status answers besides a schema, and a request's upload. */

/** JSON known by its type alone: nothing checks it. */
export interface Json<T = unknown> {
  readonly kind: 'json';
  /** For TypeScript only: never set. */
  readonly '~type'?: T;
}

/** A file: its bytes, a `Blob` on the client. */
export interface Bytes {
  readonly kind: 'bytes';
}

/** A request body sent as `FormData`, an upload. */
export interface FormBody {
  readonly kind: 'form';
}

/** What an event's data is: checked by a schema, or known by its type alone. */
export type EventData = Schema | Json;

export type Events = { readonly [name: string]: EventData };

/** Server-sent events, each `{ event, data }` by its name. */
export interface EventStream<E extends Events = Events> {
  readonly kind: 'stream';
  readonly events: E;
}

export const json = <T>(): Json<T> => ({ kind: 'json' });

export const bytes = (): Bytes => ({ kind: 'bytes' });

export const formData = (): FormBody => ({ kind: 'form' });

export const stream = <const E extends Events>(events: E): EventStream<E> => ({
  kind: 'stream',
  events,
});

/** An operation's codes at a status that leave out the API's common codes there. */
export interface Only<Codes extends readonly string[] = readonly string[]> {
  readonly kind: 'only';
  readonly codes: Codes;
}

/**
 * The operation's codes at a status, and none of the API's common ones there: `409:
 * only(['flows.closed'])`. Without it an operation's codes add to the common ones.
 */
export const only = <const Codes extends readonly [string, ...string[]]>(
  codes: Codes,
): Only<Codes> => ({ kind: 'only', codes });

/** A success's body; `null` for none (204, or a status that says it all). */
export type Body = Schema | Json | Bytes | EventStream | null;

/**
 * What a status answers. A success (2xx) is its body; any other status is an error, its code,
 * which is also the key of its text (`flows.publish.forbidden`), or several when it has several
 * reasons. An operation's codes add to the API's common codes of the same status, unless they
 * are `only(…)`.
 */
export type Answer = Body | string | readonly [string, ...string[]] | Only;

export type Answers = { readonly [status: number]: Answer };

/**
 * What an app says of an operation beyond HTTP, for its own context and `after`: that it is open
 * to anyone, the roles it needs. The package knows none of it: the app's schema, given to
 * `defineMeta`, says what it may be.
 */
export type Meta = Readonly<Record<string, unknown>>;

/** `meta` may be left out while nothing in it is required. */
type MetaPart<M> = Partial<M> extends M ? { readonly meta?: M } : { readonly meta: M };

/** An operation; `M` is what its `meta` may be, the app's. */
export type Operation<M = Meta> = MetaPart<M> & {
  readonly method: HttpMethod;
  /** Absolute and whole, a `:name` for a segment: `/flows/:flow/publish`. */
  readonly path: `/${string}`;
  /** The path's params, all of them. Without it each is a string, as the path gives it. */
  readonly params?: Schema;
  /** The query, its values as strings: a schema coerces what isn't one. */
  readonly query?: Schema;
  /** The operation's own headers, lowercase. */
  readonly headers?: Schema;
  /** A JSON body, or `formData()` for an upload. */
  readonly body?: Schema | FormBody;
  /** Every answer by status: the successes' bodies, the errors' codes. */
  readonly response: Answers;
};

/**
 * A resource's operations; `M` is what their `meta` may be. A contract written for the app's
 * meta comes from the `defineContract` of `defineMeta`, which checks it where it is written.
 */
export type Contract<M = Meta> = readonly Operation<M>[];

/**
 * A problem, as RFC 9457 has it (https://www.rfc-editor.org/rfc/rfc9457): the body of every
 * refusal, `application/problem+json`, whoever answers it. Its members are the RFC's; its code,
 * the fields of a request that didn't pass and the details are its extensions, and an app may
 * add its own (a trace id). What the server answers has every RFC member; a problem the client
 * didn't get from it (a `fallback`'s) may leave out those the RFC lets it.
 */
export interface Problem<Code extends string = string> {
  /** A URI of the problem's type; none, or `about:blank`: the status says it all. */
  readonly type?: string;
  /** The type's short summary: the status's own words for `about:blank`. */
  readonly title?: string;
  readonly status?: number;
  /** What went wrong this time, in the caller's language: the code's text. */
  readonly detail: string;
  /** A URI of this occurrence, when the server gives one. */
  readonly instance?: string;
  /** Why it was refused, and the key of its text: `flows.publish.forbidden`. */
  readonly code: Code;
  /** The texts of the fields that didn't pass, by dotted path: `{ 'names.ro': ['…'] }`. */
  readonly fields?: Readonly<Record<string, readonly string[]>>;
  /** What exactly is wrong, when the server says: each issue, or what a code lists. */
  readonly details?: readonly Readonly<Record<string, unknown>>[];
  /** The app's own members. */
  readonly [member: string]: unknown;
}

/** What every operation of a contract has unless it says otherwise; `M` is what `meta` may be. */
export interface ContractDefaults<M = Meta> {
  /** Under each operation's own `meta`, key by key: what the operation says wins. */
  readonly meta?: Partial<M>;
  /** The headers' schema of each operation that has none of its own. */
  readonly headers?: Schema;
}

type Empty = Record<never, never>;

/** An operation with its contract's defaults: what it doesn't say, the defaults do. */
type Defaulted<O, D> = Omit<D, keyof O> &
  O &
  (D extends { readonly meta: infer DM }
    ? O extends { readonly meta: infer OM }
      ? { readonly meta: Omit<DM, keyof OM> & OM }
      : unknown
    : unknown);

/** A contract's operations with its defaults. */
export type WithDefaults<C, D> = [keyof D] extends [never]
  ? C
  : { readonly [I in keyof C]: Defaulted<C[I], D> };

/**
 * A resource's operations as they are written: each method, path, status and code keeps its
 * literal type. A path that isn't absolute, two operations at one address, a success that
 * answers codes or an error that answers a body throw here. `defaults` are what every operation
 * has unless it says otherwise: `{ meta: { entry: 'tenant' }, headers: TenantHeaders }`.
 */
export function defineContract<const C extends Contract, const D extends ContractDefaults = Empty>(
  operations: C,
  defaults?: D,
): WithDefaults<C, D> {
  const defaulted = withDefaults(operations, defaults);

  index(defaulted);

  return defaulted as WithDefaults<C, D>;
}

/** Each operation with what the defaults give it; the operations themselves without any. */
function withDefaults(operations: Contract, defaults: ContractDefaults | undefined): Contract {
  if (!defaults || (defaults.meta === undefined && defaults.headers === undefined)) {
    return operations;
  }

  return operations.map((operation) => ({
    ...operation,
    ...(defaults.meta && { meta: { ...defaults.meta, ...operation.meta } }),
    ...((operation.headers ?? defaults.headers) && {
      headers: operation.headers ?? defaults.headers,
    }),
  }));
}

/** A status's answer, read once as the contracts are joined: what the server and client switch on. */
export type DeclaredAnswer =
  /** A body its schema checks. */
  | { readonly kind: 'schema'; readonly schema: Schema }
  /** JSON known by its type alone, `json<T>()`: nothing checks it. */
  | { readonly kind: 'json' }
  /** A file, `bytes()`. */
  | { readonly kind: 'bytes' }
  /** No body, `null`. */
  | { readonly kind: 'none' }
  /** Server-sent events, `stream({ … })`, by their names. */
  | { readonly kind: 'stream'; readonly events: Events }
  /** An error, by its code or codes. */
  | { readonly kind: 'refusal'; readonly codes: readonly string[] };

/** One operation, with all a server or a checking client needs at run time; `M` is its `meta`. */
export interface Entry<M = Meta> {
  /** `POST /flows/:flow/publish`. */
  readonly address: string;
  readonly method: HttpMethod;
  readonly path: string;
  /** The operation's `meta` as the API's schema made it; as written, `{}` for none, without one. */
  readonly meta: M;
  readonly params?: Schema;
  readonly query?: Schema;
  readonly headers?: Schema;
  readonly body?: Schema | FormBody;
  /** The operation's answers over the common ones, by status. */
  readonly answers: { readonly [status: number]: DeclaredAnswer };
}

/** Every contract of an API, the errors any operation may answer, and every operation by address. */
export interface Api<
  C extends readonly Contract[] = readonly Contract[],
  Common extends Answers = Answers,
  M = Meta,
> {
  readonly contracts: C;
  readonly common: Common;
  /** The code of a status no operation names there: `{ 404: 'errors.not-found' }`. */
  readonly statusCodes: StatusCodes;
  readonly operations: { readonly [address: string]: Entry<M> };
}

/** The code of each status an operation may get without naming it: a 404, a 413, a 500. */
export type StatusCodes = { readonly [status: number]: string };

export interface ApiInit<Common extends Answers> {
  /**
   * The errors any operation may answer without naming them: a request that doesn't pass its
   * schema (400), a request without the right to it (401). An operation's own codes at that
   * status add to them, unless they are `only(…)`.
   */
  readonly common?: Common;
  /**
   * The code of a status no operation names: a 404 of an address that isn't there, a 413, a 500.
   * The server answers it (an app's `statusCode` wins over it), and a client's `fallback` may
   * read the same table. A status without one is `http-<status>`.
   */
  readonly statusCodes?: StatusCodes;
}

/**
 * The API: every contract, and every operation by its address. Two operations at one address
 * throw here, as the module loads. Its operations' `meta` is what they say, unchecked: an app
 * that has a schema for it joins its contracts with the `defineContracts` of `defineMeta`.
 */
export function defineContracts<
  const C extends readonly Contract[],
  const Common extends Answers = Record<never, never>,
>(contracts: C, init: ApiInit<Common> = {}): Api<C, Common> {
  return join(contracts, init);
}

/**
 * Each operation's `meta` with a key the schema doesn't know made `never`. A literal is checked
 * for keys it shouldn't have only while it doesn't fit its type at all: beside a key it knows, a
 * misspelt one (`rols`) would pass, and a schema that strips unknown keys would drop it unsaid.
 */
export type KnownMeta<C, M> = {
  readonly [I in keyof C]: C[I] extends { readonly meta: infer V }
    ? Omit<C[I], 'meta'> & {
        readonly meta: { readonly [K in keyof V]: K extends keyof M ? V[K] : never };
      }
    : C[I];
};

/**
 * `defineContract` and `defineContracts` for an app's `meta`, whose schema is given here once.
 * The types take each operation's `meta` as the schema's input, so a value or a key it doesn't
 * know is an error where the operation is written; a field it requires is required of every
 * operation. The server sees each operation's `meta` as the schema's output, defaults filled in.
 */
export interface Definers<S extends Schema> {
  /**
   * A resource's operations, as `defineContract` makes them, whose `meta` the schema checks
   * here too, so a contract it refuses throws in its own module. With `defaults.meta` an
   * operation's own `meta` may leave out what the defaults give.
   */
  defineContract<
    const C extends Contract<
      D extends { readonly meta: object } ? Partial<InputOf<S>> : InputOf<S>
    >,
    const D extends ContractDefaults<InputOf<S>> = Empty,
  >(
    operations: C & KnownMeta<C, InputOf<S>>,
    defaults?: D & KnownMeta<[D], InputOf<S>>[0],
  ): WithDefaults<C, D>;
  /** The API, as `defineContracts` makes it, with every operation's `meta` as the schema makes it. */
  defineContracts<
    const C extends readonly Contract[] & readonly Contract<InputOf<S>>[],
    const Common extends Answers = Record<never, never>,
  >(
    contracts: C,
    init?: ApiInit<Common>,
  ): Api<C, Common, OutputOf<S>>;
}

/**
 * The app's `meta`, said once: its schema, and the `defineContract` and `defineContracts` that
 * check every operation's by it. The schema must check at once (no async refinements): it runs
 * as the modules load.
 *
 *   export const { defineContract, defineContracts } = defineMeta(
 *     z.object({ public: z.boolean().default(false), roles: z.array(z.string()).default([]) }),
 *   );
 */
export function defineMeta<S extends Schema>(meta: S): Definers<S> {
  // The types say what an operation's meta may be; at run time a contract is one like any other.
  return {
    defineContract: (operations, defaults) => {
      const defaulted = withDefaults(operations as Contract, defaults);
      const problems: string[] = [];

      for (const entry of index(defaulted)) {
        withMeta(meta, entry, problems);
      }

      if (problems.length > 0) {
        throw new TypeError(problems.join('\n'));
      }

      return defaulted as never;
    },
    defineContracts: (contracts, init = {}) => join(contracts, init, meta),
  };
}

function join<C extends readonly Contract[], Common extends Answers, M>(
  contracts: C,
  init: ApiInit<Common>,
  meta?: Schema,
): Api<C, Common, M> {
  const common = (init.common ?? {}) as Common;
  const operations: Record<string, Entry> = {};
  const problems: string[] = [];

  for (const [status, answer] of Object.entries(common)) {
    if (readAnswer(answer).kind !== 'refusal' || isSuccess(Number(status))) {
      throw new TypeError(`The common ${status} isn't an error's code`);
    }
  }

  for (const contract of contracts) {
    for (const entry of index(contract, common, operations)) {
      operations[entry.address] = meta ? withMeta(meta, entry, problems) : entry;
    }
  }

  if (problems.length > 0) {
    throw new TypeError(problems.join('\n'));
  }

  return {
    contracts,
    common,
    statusCodes: init.statusCodes ?? {},
    operations: operations as Api<C, Common, M>['operations'],
  };
}

/** The entry with its `meta` as the schema makes it; one it refuses is a problem. */
function withMeta(schema: Schema, entry: Entry, problems: string[]): Entry {
  const checked = checkNow(schema, entry.meta);

  if (checked.ok) {
    return { ...entry, meta: checked.value as Meta };
  }

  for (const issue of checked.issues) {
    const where = issue.path.length > 0 ? ` ${issue.path.join('.')}` : '';

    problems.push(`${entry.address}: its meta${where} doesn't pass: ${issue.message}`);
  }

  return entry;
}

function index(
  contract: Contract,
  common: Answers = {},
  taken: Readonly<Record<string, Entry>> = {},
): Entry[] {
  const entries: Entry[] = [];
  const seen = new Set<string>();

  for (const operation of contract) {
    const address = `${operation.method} ${operation.path}`;

    if (!operation.path.startsWith('/')) {
      throw new TypeError(`${address}: the path isn't absolute`);
    }

    if (seen.has(address) || taken[address]) {
      throw new TypeError(`${address} is in the contracts twice`);
    }

    seen.add(address);

    const answers: Record<number, DeclaredAnswer> = {};

    // The common codes are checked as the contracts are joined: each is an error's.
    for (const [status, answer] of Object.entries(common)) {
      answers[Number(status)] = readAnswer(answer);
    }

    for (const [status, answer] of Object.entries(operation.response)) {
      const declared = readAnswer(answer);

      if (isSuccess(Number(status)) === (declared.kind === 'refusal')) {
        throw new TypeError(
          isSuccess(Number(status))
            ? `${address}: ${status} is a success, so it answers a body, not codes`
            : `${address}: ${status} is an error, so it answers its codes, not a body`,
        );
      }

      const shared = answers[Number(status)];

      // The operation's codes add to the common ones of the status, unless they are `only(…)`.
      answers[Number(status)] =
        shared?.kind === 'refusal' && declared.kind === 'refusal' && !isOnly(answer)
          ? { kind: 'refusal', codes: [...new Set([...shared.codes, ...declared.codes])] }
          : declared;
    }

    entries.push({
      address,
      method: operation.method,
      path: operation.path,
      meta: operation.meta ?? {},
      ...(operation.params && { params: operation.params }),
      ...(operation.query && { query: operation.query }),
      ...(operation.headers && { headers: operation.headers }),
      ...(operation.body && { body: operation.body }),
      answers,
    });
  }

  return entries;
}

export const isSuccess = (status: number) => status >= 200 && status < 300;

const isOnly = (answer: Answer): answer is Only =>
  typeof answer === 'object' &&
  answer !== null &&
  !isSchema(answer) &&
  'kind' in answer &&
  answer.kind === 'only';

function readAnswer(answer: Answer): DeclaredAnswer {
  if (answer === null) {
    return { kind: 'none' };
  }

  if (typeof answer === 'string') {
    return { kind: 'refusal', codes: [answer] };
  }

  // A schema first: valibot's have a `kind` of their own.
  if (isSchema(answer)) {
    return { kind: 'schema', schema: answer };
  }

  if (!('kind' in answer)) {
    return { kind: 'refusal', codes: answer };
  }

  if (answer.kind === 'only') {
    return { kind: 'refusal', codes: answer.codes };
  }

  return answer.kind === 'stream'
    ? { kind: 'stream', events: answer.events }
    : { kind: answer.kind };
}

/** The codes an operation declares for a status: none when it declares a body or nothing. */
export function codesAt(entry: Entry, status: number): readonly string[] {
  const declared = entry.answers[status];

  return declared?.kind === 'refusal' ? declared.codes : [];
}

/** The operation at a method and path, for a client that checks; a programming error if none. */
export function entryAt(api: Api, method: HttpMethod, path: string): Entry {
  const entry = api.operations[`${method} ${path}`];

  if (!entry) {
    throw new TypeError(`${method} ${path} isn't an operation of the contracts`);
  }

  return entry;
}
