import { undone } from './helpers.js';
import { rateHeaders } from './limits.js';
import type { MacroAt } from './macros.js';
import { Refusal } from './options.js';
import type { RunOptions } from './options.js';
import { checkRequest } from './request.js';
import { answer, problemResponse, refuse, statusProblem } from './response.js';
import type { Bound, Found } from './router.js';
import type { Upload } from './upload.js';

/*
 * An operation run: its macros' `around`, their `derive`, its request checked, their
 * `beforeHandle`, its handler, its duties and its answer; a request no operation takes, answered
 * as the app answers it.
 */

/** The operation a request found, run through its macros and handler; a HEAD without the body. */
export async function runFound(
  found: Extract<Found, { kind: 'operation' }>,
  request: Request,
  headers: Headers,
): Promise<Response> {
  const { bound, params, url, head } = found;
  const answered = await run(bound, params, request, url, headers);

  if (!head) {
    return answered;
  }

  await answered.body?.cancel();

  return new Response(null, { status: answered.status, headers: answered.headers });
}

/** A request no operation takes: 405 and what the address allows, or 404, as the app answers them. */
export async function noOperation(
  options: RunOptions,
  found: Exclude<Found, { kind: 'operation' }>,
  request: Request,
  headers: Headers,
): Promise<Response> {
  const status = found.kind === 'methods' ? 405 : 404;

  if (found.kind === 'methods') {
    headers.set('allow', found.allowed.join(', '));
  }

  return problemResponse(
    options,
    request,
    undefined,
    status,
    await statusProblem(options, status, request),
    headers,
  );
}

async function run(
  bound: Bound,
  rawParams: Record<string, string>,
  request: Request,
  url: URL,
  headers: Headers,
): Promise<Response> {
  const at: MacroAt = { request, entry: bound.entry, headers };
  // Each `around` wraps those after it, the first outermost.
  const chain = bound.macros.reduceRight<() => Promise<Response>>(
    (next, { macro, value }) => (macro.around ? () => macro.around!(value, next, at) : next),
    () => handled(bound, rawParams, request, url, headers, at),
  );

  try {
    return await chain();
  } catch (error) {
    rateHeaders(request, headers);

    return refuse(bound.options, bound.entry, error, request, headers);
  }
}

/** The macros' additions, the request's parts, the handler, its duties and its answer; a refusal's problem. */
async function handled(
  { options, entry, handle, macros }: Bound,
  rawParams: Record<string, string>,
  request: Request,
  url: URL,
  headers: Headers,
  at: MacroAt,
): Promise<Response> {
  try {
    // What each `derive` adds, the next ones and the handler get, in the order of the macros.
    let added: object = {};

    for (const { macro, value } of macros) {
      if (macro.derive) {
        added = { ...added, ...(await macro.derive(value, { ...added, request }, at)) };
      }
    }

    const { parts, upload } = await checkRequest(entry, rawParams, url, request, options);
    const input = { ...added, ...parts, request };

    for (const { macro, value } of macros) {
      await macro.beforeHandle?.(value, input, at);
    }

    const reply = await withUpload(upload, () =>
      handle({
        ...input,
        responseHeaders: headers,
        response: (status: number, body?: unknown) => ({ status, body }),
        fail: (status: number, code: string, more?: object) => {
          throw new Refusal({ ...more, status, code });
        },
      } as never),
    );

    const owed = undone(request);

    if (owed.length > 0) {
      throw new Error(`The handler of ${entry.address} didn't do its duty: ${owed.join(', ')}`);
    }

    rateHeaders(request, headers);

    return await answer(options, entry, reply, headers, request);
  } catch (error) {
    rateHeaders(request, headers);

    return refuse(options, entry, error, request, headers);
  }
}

/**
 * The handler's answer, over an upload read as it comes: once the body broke (a limit, a part
 * that is no form's), the answer is that, whatever the handler made of it. The rest of the body
 * is left unread.
 */
async function withUpload<T>(upload: Upload | undefined, handle: () => T | Promise<T>): Promise<T> {
  if (!upload) {
    return handle();
  }

  try {
    const reply = await handle();

    if (upload.failure() !== undefined) {
      throw upload.failure();
    }

    return reply;
  } catch (error) {
    throw upload.failure() ?? error;
  } finally {
    await upload.close();
  }
}
