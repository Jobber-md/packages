import { STATUS_CODES } from 'node:http';

import type { Entry, Problem } from '../contract/contract.js';
import { codesAt } from '../contract/entries.js';
import { fieldsOf, PROBLEM_MEDIA_TYPE } from '../contract/problem.js';
import type { Issue } from '../contract/schema.js';
import { responseOf } from './light-response.js';
import { Refusal } from './options.js';
import type { RunOptions } from './options.js';

/* A refusal as the answer: what the server refuses itself, and any error as its problem. */

/** What the server says of a refusal: its code, its text and what it adds. The answer adds the rest. */
type ProblemInit = Pick<Problem, 'code' | 'detail' | 'fields' | 'details'>;

/** A part of the request its schema refused: a 400 with the fields' texts. */
export class InvalidRequest extends Error {
  readonly issues: readonly Issue[];

  constructor(issues: readonly Issue[]) {
    super('The request is not what the contract says');
    this.issues = issues;
  }
}

/**
 * What the server refuses itself, by its status alone: a param its schema refused is an address
 * that isn't there (404), a body larger than its limit is a 413, an upload that isn't a form a
 * 400. No operation declares it, and its code is the status's, whatever the operation names
 * there: its codes for 404 are of a record it reads, not of a malformed address.
 */
export class ServerRefusal extends Error {
  readonly status: number;

  constructor(status: number) {
    super(`The server refused the request with ${String(status)}`);
    this.status = status;
  }
}

/**
 * A thrown error as the answer: a refusal with its code's text when its operation declares it,
 * with its status's text when it doesn't (and a report), and anything else a 500. A refusal
 * without a code takes its status's only code, a common one too.
 */
export async function refuse(
  options: RunOptions,
  entry: Entry | undefined,
  error: unknown,
  request: Request,
  headers: Headers,
  reported = false,
): Promise<Response> {
  if (error instanceof InvalidRequest && entry) {
    const problem = await invalidProblem(options, entry, error.issues, request);

    return problemResponse(options, request, entry, 400, problem, headers);
  }

  if (error instanceof ServerRefusal) {
    return problemResponse(
      options,
      request,
      entry,
      error.status,
      await statusProblem(options, error.status, request),
      headers,
    );
  }

  const refusal =
    error instanceof Refusal ? error.init : (options.refusalOf?.(error, request, entry) ?? null);

  if (!refusal) {
    if (!reported) {
      options.report?.({ kind: 'error', entry, error }, request);
    }

    return problemResponse(
      options,
      request,
      entry,
      500,
      await statusProblem(options, 500, request),
      headers,
    );
  }

  for (const [name, value] of new Headers(refusal.headers)) {
    headers.set(name, value);
  }

  // Before an operation was found (an app's hook, an adapter's refusal) no contract declares a
  // code: the one the app gives is its own, with its text.
  const codes = entry ? codesAt(entry, refusal.status) : [];
  const code =
    refusal.code === undefined
      ? codes.length === 1
        ? codes[0]
        : undefined
      : !entry || codes.includes(refusal.code)
        ? refusal.code
        : undefined;

  if (code === undefined && entry) {
    options.report?.({ kind: 'undeclared', entry, refusal }, request);
  }

  const problem =
    code === undefined
      ? await statusProblem(options, refusal.status, request, refusal.values)
      : { code, detail: await translate(options, code, request, refusal.values) };

  return problemResponse(
    options,
    request,
    entry,
    refusal.status,
    {
      ...problem,
      // An undeclared refusal keeps its own code, so the log and the client agree on what it was.
      ...(code === undefined && refusal.code !== undefined && { code: refusal.code }),
      ...(refusal.fields && { fields: refusal.fields }),
      ...(refusal.details && { details: refusal.details }),
    },
    headers,
  );
}

/** The text of a key: the app's, or the key itself. */
function translate(
  options: RunOptions,
  key: string,
  request: Request,
  values?: Readonly<Record<string, unknown>>,
): string | Promise<string> {
  return options.translate ? options.translate(key, request, values) : key;
}

/** A 400: the status's code, the first field's text as the detail, every field's texts by path. */
async function invalidProblem(
  options: RunOptions,
  entry: Entry,
  issues: readonly Issue[],
  request: Request,
): Promise<ProblemInit> {
  const fields = await fieldsOf(issues, (key, values) => translate(options, key, request, values));
  const codes = codesAt(entry, 400);
  const code = codes[0] ?? statusCodeOf(options, 400);
  const first = Object.values(fields)[0]?.[0];

  return {
    code,
    detail: first ?? (await translate(options, code, request)),
    fields,
    details: issues,
  };
}

/** A status its operation doesn't name: the status's code, and its text. */
export async function statusProblem(
  options: RunOptions,
  status: number,
  request: Request,
  values?: Readonly<Record<string, unknown>>,
): Promise<ProblemInit> {
  const code = statusCodeOf(options, status);

  return { code, detail: await translate(options, code, request, values) };
}

/** The code of a status: the app's `statusCodes`, or `http-<status>`. */
function statusCodeOf(options: RunOptions, status: number): string {
  return options.statusCodes[status] ?? `http-${String(status)}`;
}

/* A refusal as RFC 9457's problem: `application/problem+json`, its type, title and status. */

/** The names RFC 9110 gave two statuses: Node's list still has their older ones. */
const RENAMED: Readonly<Record<number, string>> = {
  413: 'Content Too Large',
  422: 'Unprocessable Content',
};

/** A status's own words, the title of `about:blank`. */
function statusTitle(status: number): string {
  return (
    RENAMED[status] ?? STATUS_CODES[status] ?? (status >= 500 ? 'Server Error' : 'Client Error')
  );
}

/** The refusal as its problem, `about:blank` and titled by its status, then the app's `problem`. */
export async function problemResponse(
  options: RunOptions,
  request: Request,
  entry: Entry | undefined,
  status: number,
  init: ProblemInit,
  headers: Headers,
): Promise<Response> {
  const plain: Problem = {
    type: 'about:blank',
    title: statusTitle(status),
    status,
    detail: init.detail,
    code: init.code,
    ...(init.fields && { fields: init.fields }),
    ...(init.details && { details: init.details }),
  };
  const problem = options.problem ? await options.problem(plain, request, entry, headers) : plain;

  headers.set('content-type', PROBLEM_MEDIA_TYPE);

  return responseOf(request, JSON.stringify(problem), status, headers);
}
