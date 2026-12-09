import { codesAt } from '../contract/contract.js';
import type { Entry, Events, Problem, StatusCodes } from '../contract/contract.js';
import { fieldsOf, PROBLEM_MEDIA_TYPE } from '../contract/problem.js';
import { check, isSchema } from '../contract/schema.js';
import type { Issue } from '../contract/schema.js';
import { EVENT_STREAM, writeComment, writeEvent } from '../sse.js';
import { Refusal } from './context.js';
import type { ContextOptions, Reply } from './context.js';
import { fileHeadersOf } from './helpers.js';

/* The answer: a success checked by its status's schema, a stream of events, or a refusal as its problem. */

/** The app's options and what the API says of its statuses: what every answer is built with. */
export type Settings<Ctx> = ContextOptions<Ctx> & { readonly statusCodes: StatusCodes };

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

/** The handler's answer, checked: its status declared, its body passing the status's schema. */
export async function answer<Ctx>(
  options: Settings<Ctx>,
  entry: Entry,
  reply: Reply,
  headers: Headers,
  request: Request,
): Promise<Response> {
  const declared = entry.answers[reply.status];
  const notAllowed = (issues: readonly Issue[]) => {
    options.report?.({ kind: 'invalid-answer', entry, status: reply.status, issues }, request);

    return refuse(options, entry, new Error('invalid answer'), request, headers, true);
  };

  if (declared === undefined || declared.kind === 'refusal') {
    return notAllowed([
      { message: `${String(reply.status)} isn't a success of the operation`, path: [] },
    ]);
  }

  if (declared.kind === 'none') {
    return new Response(null, { status: reply.status, headers });
  }

  if (declared.kind === 'bytes') {
    // A `file()`'s type and name, unless the handler set its own.
    for (const [name, value] of fileHeadersOf(reply.body) ?? []) {
      if (!headers.has(name)) {
        headers.set(name, value);
      }
    }

    if (!headers.has('content-type')) {
      headers.set('content-type', 'application/octet-stream');
    }

    return new Response(reply.body as BodyInit, { status: reply.status, headers });
  }

  if (declared.kind === 'stream') {
    return eventStream(options, entry, declared.events, reply, headers, request);
  }

  if (declared.kind === 'schema') {
    const checked = await check(declared.schema, reply.body);

    if (!checked.ok) {
      return notAllowed(checked.issues);
    }

    return jsonResponse(reply.status, checked.value, headers);
  }

  // `json<T>()`: JSON known by its type alone, sent as it is.
  return jsonResponse(reply.status, reply.body, headers);
}

function jsonResponse(status: number, body: unknown, headers: Headers): Response {
  headers.set('content-type', 'application/json');

  return new Response(JSON.stringify(body), { status, headers });
}

/** An `AsyncIterable` of events as `text/event-stream`, each event's data checked by its schema. */
function eventStream<Ctx>(
  options: Settings<Ctx>,
  entry: Entry,
  declared: Events,
  reply: Reply,
  headers: Headers,
  request: Request,
): Response {
  const events = reply.body as AsyncIterable<{ event: string; data: unknown }>;
  const encoder = new TextEncoder();
  let keepAlive: ReturnType<typeof setInterval> | undefined;
  let iterator: AsyncIterator<{ event: string; data: unknown }> | undefined;

  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      keepAlive = setInterval(
        () => controller.enqueue(encoder.encode(writeComment('keep-alive'))),
        options.keepAliveMs ?? 25_000,
      );
    },
    async pull(controller) {
      iterator ??= events[Symbol.asyncIterator]();

      try {
        // A dropped event enqueues nothing, and a stream calls `pull` again only once one is
        // enqueued: the next event is read here, or the stream would wait for the keep-alive.
        for (;;) {
          const next = await iterator.next();

          if (next.done) {
            clearInterval(keepAlive);
            controller.close();
            return;
          }

          const schema = declared[next.value.event];
          let data = next.value.data;

          if (schema === undefined) {
            options.report?.(
              {
                kind: 'invalid-answer',
                entry,
                status: reply.status,
                issues: [
                  { message: `The event "${next.value.event}" isn't in the contract`, path: [] },
                ],
              },
              request,
            );
            continue;
          }

          if (isSchema(schema)) {
            const checked = await check(schema, data);

            if (!checked.ok) {
              options.report?.(
                { kind: 'invalid-answer', entry, status: reply.status, issues: checked.issues },
                request,
              );
              continue;
            }

            data = checked.value;
          }

          controller.enqueue(encoder.encode(writeEvent(next.value.event, JSON.stringify(data))));

          return;
        }
      } catch (error) {
        clearInterval(keepAlive);
        options.report?.({ kind: 'error', entry, error }, request);
        controller.error(error);
      }
    },
    async cancel() {
      clearInterval(keepAlive);
      await iterator?.return?.();
    },
  });

  headers.set('content-type', EVENT_STREAM);
  headers.set('cache-control', 'no-store');

  return new Response(body, { status: reply.status, headers });
}

/**
 * A thrown error as the answer: a refusal with its code's text when its operation declares it,
 * with its status's text when it doesn't (and a report), and anything else a 500. A refusal
 * without a code takes its status's only code, a common one too.
 */
export async function refuse<Ctx>(
  options: Settings<Ctx>,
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

  // Before an operation was found (an adapter's refusal) no code is declared, and none is due.
  const codes = entry ? codesAt(entry, refusal.status) : [];
  const code =
    refusal.code === undefined
      ? codes.length === 1
        ? codes[0]
        : undefined
      : codes.includes(refusal.code)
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
function translate<Ctx>(
  options: Settings<Ctx>,
  key: string,
  request: Request,
  values?: Readonly<Record<string, unknown>>,
): string | Promise<string> {
  return options.translate ? options.translate(key, request, values) : key;
}

/** A 400: the status's code, the first field's text as the detail, every field's texts by path. */
async function invalidProblem<Ctx>(
  options: Settings<Ctx>,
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
export async function statusProblem<Ctx>(
  options: Settings<Ctx>,
  status: number,
  request: Request,
  values?: Readonly<Record<string, unknown>>,
): Promise<ProblemInit> {
  const code = statusCodeOf(options, status);

  return { code, detail: await translate(options, code, request, values) };
}

/** The code of a status: the app's `statusCode`, the API's `statusCodes`, or `http-<status>`. */
function statusCodeOf<Ctx>(options: Settings<Ctx>, status: number): string {
  return options.statusCode?.(status) ?? options.statusCodes[status] ?? `http-${String(status)}`;
}

/* A refusal as RFC 9457's problem: `application/problem+json`, its type, title and status. */

/** A status's own words (RFC 9110 and the RFCs that add a status), the title of `about:blank`. */
const TITLES: Readonly<Record<number, string>> = {
  400: 'Bad Request',
  401: 'Unauthorized',
  402: 'Payment Required',
  403: 'Forbidden',
  404: 'Not Found',
  405: 'Method Not Allowed',
  406: 'Not Acceptable',
  407: 'Proxy Authentication Required',
  408: 'Request Timeout',
  409: 'Conflict',
  410: 'Gone',
  411: 'Length Required',
  412: 'Precondition Failed',
  413: 'Content Too Large',
  414: 'URI Too Long',
  415: 'Unsupported Media Type',
  416: 'Range Not Satisfiable',
  417: 'Expectation Failed',
  421: 'Misdirected Request',
  422: 'Unprocessable Content',
  423: 'Locked',
  424: 'Failed Dependency',
  425: 'Too Early',
  426: 'Upgrade Required',
  428: 'Precondition Required',
  429: 'Too Many Requests',
  431: 'Request Header Fields Too Large',
  451: 'Unavailable For Legal Reasons',
  500: 'Internal Server Error',
  501: 'Not Implemented',
  502: 'Bad Gateway',
  503: 'Service Unavailable',
  504: 'Gateway Timeout',
  505: 'HTTP Version Not Supported',
  507: 'Insufficient Storage',
  508: 'Loop Detected',
  511: 'Network Authentication Required',
};

export function statusTitle(status: number): string {
  return TITLES[status] ?? (status >= 500 ? 'Server Error' : 'Client Error');
}

/** The refusal as its problem, `about:blank` and titled by its status, then the app's `problem`. */
export async function problemResponse<Ctx>(
  options: Settings<Ctx>,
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

  return new Response(JSON.stringify(problem), { status, headers });
}
