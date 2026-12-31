import type { Entry, Problem } from '../contract/contract.js';
import { readProblem } from '../contract/problem.js';
import { check } from '../contract/schema.js';
import type { Issue } from '../contract/schema.js';
import { networkFailure } from './send.js';
import type { CallSettings } from './send.js';
import type { Failure } from './types.js';

/* An answer read as a result: its body, its status by the contract, a failure given its problem. */

/*
 * A success of any status and body, before the client is cast to the contract's types.
 * `Success<never>` would be `never` itself: it maps over the statuses of `never`.
 */
export type AnySuccess = { readonly ok: true; readonly status: number; readonly data: unknown };

/**
 * The answer as a result: by the operation's responses on a client that checks, else a success
 * for a 2xx, a JSON error as refused and anything else as unexpected. A body the network cut
 * after its headers is a `network` failure, as a request that got none.
 */
export async function answer(
  settings: CallSettings,
  response: Response,
  entry: Entry | undefined,
  signal: AbortSignal | undefined,
): Promise<AnySuccess | Failure> {
  let read: Read;

  try {
    read = await readBody(response);
  } catch (error) {
    return networkFailure(error, signal);
  }

  const requestId = response.headers.get(settings.requestIdHeader ?? 'x-request-id') ?? undefined;
  const marks = requestId === undefined ? {} : { requestId };

  if (entry) {
    return byContract(entry, response.status, read, marks);
  }

  if (response.ok) {
    return { ok: true, status: response.status, data: read.data };
  }

  // Without the contract the statuses it declares aren't known here. A server that checks its
  // responses answers only those, so a problem is one of them; any other error came from
  // something else on the way (a proxy's page, a gateway's JSON).
  return read.problem
    ? ({
        ok: false,
        kind: 'refused',
        status: response.status,
        error: read.data,
        ...marks,
      } as unknown as Failure)
    : { ok: false, kind: 'unexpected', status: response.status, error: read.data, ...marks };
}

/**
 * A failure as it is given: one the server sent no problem for gets the `fallback`'s, then
 * `onFailure` sees it. What either throws replaces the result.
 */
export async function settle(settings: CallSettings, failure: Failure): Promise<Failure> {
  const given =
    settings.fallback && failure.kind !== 'refused'
      ? ({ ...failure, error: await settings.fallback(failure) } as Failure)
      : failure;

  await settings.onFailure?.(given);

  return given;
}

interface Read {
  readonly data: unknown;
  /** The body parsed as JSON. */
  readonly json: boolean;
  /** An RFC 9457 problem: `application/problem+json`, with a code; `data` has its detail. */
  readonly problem?: boolean;
  /** A JSON body that didn't parse. */
  readonly broken?: Issue;
}

/**
 * The body: JSON parsed, a success that isn't JSON as a `Blob` (a file), an error that isn't as
 * its text; nothing, 204 and an empty body as `undefined`.
 */
async function readBody(response: Response): Promise<Read> {
  if (response.status === 204 || response.status === 205 || response.status === 304) {
    return { data: undefined, json: false };
  }

  const type = response.headers.get('content-type') ?? '';

  if (/\bjson\b/i.test(type)) {
    const text = await response.text();

    if (text === '') {
      return { data: undefined, json: false };
    }

    try {
      const data = JSON.parse(text) as unknown;
      const problem = problemOf(type, data);

      return problem ? { data: problem, json: true, problem: true } : { data, json: true };
    } catch (error) {
      return { data: text, json: false, broken: { message: String(error), path: [] } };
    }
  }

  if (response.ok) {
    const blob = await response.blob();

    return { data: blob.size === 0 ? undefined : blob, json: false };
  }

  const text = await response.text();

  return { data: text === '' ? undefined : text, json: false };
}

/** An RFC 9457 problem of this API: its media type, and a problem's members. */
function problemOf(type: string, data: unknown): Problem | undefined {
  return /^application\/problem\+json\b/i.test(type) ? readProblem(data) : undefined;
}

/** A response read by the operation's responses: its status declared, its body checked. */
async function byContract(
  entry: Entry,
  status: number,
  read: Read,
  marks: { requestId?: string },
): Promise<AnySuccess | Failure> {
  const declared = entry.answers[status];

  if (declared === undefined) {
    return { ok: false, kind: 'unexpected', status, error: read.data, ...marks };
  }

  let data = read.data;

  if (read.broken) {
    return { ok: false, kind: 'invalid', part: 'response', status, issues: [read.broken] };
  }

  // An error the operation declares: its body is a problem with one of its codes. A success is
  // its body: the contract lets no status be both.
  if (declared.kind === 'refusal') {
    const code = (read.data as { code?: unknown } | undefined)?.code;

    if (!read.problem || !declared.codes.includes(code as string)) {
      return { ok: false, kind: 'unexpected', status, error: read.data, ...marks };
    }

    return { ok: false, kind: 'refused', status, error: read.data, ...marks } as unknown as Failure;
  }

  if (declared.kind === 'schema') {
    const checked = await check(declared.schema, read.data);

    if (!checked.ok) {
      return { ok: false, kind: 'invalid', part: 'response', status, issues: checked.issues };
    }

    data = checked.value;
  } else if (declared.kind === 'none') {
    data = undefined;
  }

  return { ok: true, status, data };
}
