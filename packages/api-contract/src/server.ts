import { bodyKind } from './contract.js';
import type { Entry } from './contract.js';
import { check, checkFields, isSchema } from './schema.js';
import type { Issue } from './schema.js';
import type { AnyContract } from './types.js';

/*
 * The server's side of a contract, `@jobber-space/api-contract/server`, for any framework: an
 * adapter (a NestJS decorator, a router of its own) finds the operation, checks the request by
 * it before the handler runs and the handler's response after, and compares the routes it
 * serves with the contract as the API starts.
 *
 *   const entry = api.operations['POST /flows/:flow/publish'];
 *   const request = await checkRequest(entry, { params, query, headers, body });
 *   if (!request.ok) return refuse(400, request);
 *   const response = await checkResponse(entry, answer.status, answer.body);
 */

export type { Entry } from './contract.js';
export type { Issue } from './schema.js';
export type { EventOf, OperationAt, Operations, RequestOf, ResponseOf } from './types.js';

/** What a framework gives of a request. Missing parts are empty. */
export interface IncomingRequest {
  /** The path's params, as the router matched them. */
  readonly params?: Readonly<Record<string, string>>;
  /** The query: `URLSearchParams`, or an object a framework parsed. */
  readonly query?: URLSearchParams | Readonly<Record<string, unknown>>;
  readonly headers?: Headers | Readonly<Record<string, string | readonly string[] | undefined>>;
  /** The body already parsed: JSON's value, or whatever the framework makes of a form. */
  readonly body?: unknown;
}

export interface CheckedRequest {
  readonly params: unknown;
  readonly query: unknown;
  readonly headers: unknown;
  readonly body: unknown;
}

export type RequestCheck =
  | { readonly ok: true; readonly value: CheckedRequest }
  | {
      readonly ok: false;
      readonly part: 'params' | 'query' | 'headers' | 'body';
      readonly issues: readonly Issue[];
    };

/**
 * The request checked by the operation's schemas, each part's output for the handler. The
 * params by the operation's schema, or each by the contract's schema of its name; a part
 * without a schema: the params as they came, no query or headers, the body as it came for a
 * form and none otherwise. Which part failed is the adapter's to answer: a param that doesn't
 * fit may be a 404, as a record that isn't there.
 */
export async function checkRequest(entry: Entry, request: IncomingRequest): Promise<RequestCheck> {
  const params = request.params ?? {};
  let checkedParams: unknown = params;

  if (entry.params) {
    const checked = await check(entry.params, params);

    if (!checked.ok) {
      return { ok: false, part: 'params', issues: checked.issues };
    }

    checkedParams = checked.value;
  } else if (entry.namedParams) {
    const checked = await checkFields(entry.namedParams, params);

    if (!checked.ok) {
      return { ok: false, part: 'params', issues: checked.issues };
    }

    checkedParams = checked.value;
  }

  let query: unknown;

  if (entry.query) {
    const checked = await check(entry.query, queryObject(request.query));

    if (!checked.ok) {
      return { ok: false, part: 'query', issues: checked.issues };
    }

    query = checked.value;
  }

  let headers: unknown;

  if (entry.headers.length > 0) {
    const given = headerObject(request.headers);
    let merged: Record<string, unknown> = {};

    for (const schema of entry.headers) {
      const checked = await check(schema, given);

      if (!checked.ok) {
        return { ok: false, part: 'headers', issues: checked.issues };
      }

      merged = { ...merged, ...(checked.value as Record<string, unknown>) };
    }

    headers = merged;
  }

  let body: unknown;

  if (entry.body && isSchema(entry.body)) {
    const checked = await check(entry.body, request.body);

    if (!checked.ok) {
      return { ok: false, part: 'body', issues: checked.issues };
    }

    body = checked.value;
  } else if (entry.body) {
    body = request.body;
  }

  return { ok: true, value: { params: checkedParams, query, headers, body } };
}

export type ResponseCheck =
  | { readonly ok: true; readonly body: unknown }
  | { readonly ok: false; readonly reason: 'status'; readonly status: number }
  | {
      readonly ok: false;
      readonly reason: 'body';
      readonly status: number;
      readonly issues: readonly Issue[];
    };

/**
 * A handler's response checked by the contract: its status declared, its body passing the
 * status's schema. The body to send is the schema's output, so what the schema doesn't name
 * (a password's hash on a user) never leaves. A body known by its type alone, a file or a
 * stream passes as it is; a status without a body must have none.
 */
export async function checkResponse(
  entry: Entry,
  status: number,
  body: unknown,
): Promise<ResponseCheck> {
  const declared = entry.responses[status];

  if (declared === undefined) {
    return { ok: false, reason: 'status', status };
  }

  if (isSchema(declared)) {
    const checked = await check(declared, body);

    return checked.ok
      ? { ok: true, body: checked.value }
      : { ok: false, reason: 'body', status, issues: checked.issues };
  }

  if (bodyKind(declared) === 'none' && body !== undefined && body !== null) {
    return {
      ok: false,
      reason: 'body',
      status,
      issues: [{ message: 'This status has no body', path: [] }],
    };
  }

  return { ok: true, body };
}

/** A route the server serves, as its framework names it. */
export interface ServedRoute {
  readonly method: string;
  /** With `:name` params, as the contract writes them. */
  readonly path: string;
  /** Where it is served, for the message: `FlowsController.publish`. */
  readonly where?: string;
}

/**
 * What differs between a contract and the routes a server serves: an operation no route serves,
 * a route the contract doesn't name. Empty when they agree; an API throws with the list as it
 * starts, so neither side can drift.
 */
export function compareRoutes(contract: AnyContract, served: readonly ServedRoute[]): string[] {
  const problems: string[] = [];
  const seen = new Set<string>();

  for (const route of served) {
    const address = `${route.method.toUpperCase()} ${route.path}`;
    const where = route.where ? ` (${route.where})` : '';

    seen.add(address);

    if (!contract.operations[address]) {
      problems.push(`${address}${where} is served, and the contract doesn't name it`);
    }
  }

  for (const entry of Object.values(contract.operations)) {
    if (!seen.has(entry.address)) {
      problems.push(`${entry.name} (${entry.address}) is in the contract, and nothing serves it`);
    }
  }

  return problems;
}

/**
 * The query as a schema reads it: a key given once is a string, given again a list of strings.
 * A schema of a list field takes a single string too (`z.union([z.string(), z.array(z.string())])`
 * or a preprocess), since `?tag=a` is a list of one. A query a framework has parsed already
 * passes as it is, hence `unknown`.
 */
export function queryObject(query: IncomingRequest['query']): Record<string, unknown> {
  if (!(query instanceof URLSearchParams)) {
    return { ...query };
  }

  const values: Record<string, string | string[]> = {};

  for (const name of new Set(query.keys())) {
    const all = query.getAll(name);

    values[name] = all.length === 1 ? (all[0] as string) : all;
  }

  return values;
}

/** Headers as a plain object, lowercase names, a repeated header joined by commas. */
export function headerObject(headers: IncomingRequest['headers']): Record<string, string> {
  if (headers instanceof Headers) {
    return Object.fromEntries(headers.entries());
  }

  const values: Record<string, string> = {};

  for (const [name, value] of Object.entries(headers ?? {})) {
    if (value !== undefined) {
      values[name.toLowerCase()] = typeof value === 'string' ? value : value.join(', ');
    }
  }

  return values;
}
