import type { Entry } from '../contract/contract.js';
import { isSchema } from '../contract/schema.js';
import type { ServerOptions } from './context.js';
import { Refusal } from './context.js';
import { undone } from './helpers.js';
import { rateHeaders } from './limits.js';
import { checkRequest, jsonBody } from './request.js';
import { answer, problemResponse, refuse, statusProblem } from './response.js';
import type { Settings } from './response.js';
import type { Found } from './router.js';
import type { Route } from './routes.js';
import type { Upload } from './upload.js';

/*
 * An operation run: its macros, its context, its request checked, its handler, its duties and
 * its answer; a request no operation takes, answered as the app answers it.
 */

/** The operation a request found, run through its module's context and handler; a HEAD without the body. */
export async function runFound(
  found: Extract<Found, { kind: 'operation' }>,
  request: Request,
  headers: Headers,
): Promise<Response> {
  const { bound, params, url, head } = found;
  const answered = await run(
    bound.options,
    bound.entry,
    bound.handle,
    params,
    request,
    url,
    headers,
  );

  if (!head) {
    return answered;
  }

  await answered.body?.cancel();

  return new Response(null, { status: answered.status, headers: answered.headers });
}

/** A request no operation takes: 405 and what the address allows, or 404, as the app answers them. */
export async function noOperation(
  options: ServerOptions<unknown>,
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

async function run<Ctx>(
  options: Settings<Ctx>,
  entry: Entry,
  handle: Route['handle'],
  rawParams: Record<string, string>,
  request: Request,
  url: URL,
  headers: Headers,
): Promise<Response> {
  const operation = () => handled(options, entry, handle, rawParams, request, url, headers);
  const body = () =>
    isSchema(entry.body) ? jsonBody(request, options) : Promise.resolve(undefined);
  // The macros its meta asks for, in the order they are given, the first outermost.
  const chain = Object.entries(options.macros ?? {}).reduceRight<() => Promise<Response>>(
    (next, [key, macro]) => {
      const value = entry.meta[key];

      return macro === undefined || value === undefined
        ? next
        : () => macro(value, { request, entry, headers, body, next });
    },
    operation,
  );

  try {
    return await chain();
  } catch (error) {
    rateHeaders(request, headers);

    return refuse(options, entry, error, request, headers);
  }
}

/** The context, the request's parts, the handler, its duties and its answer; a refusal's problem. */
async function handled<Ctx>(
  options: Settings<Ctx>,
  entry: Entry,
  handle: Route['handle'],
  rawParams: Record<string, string>,
  request: Request,
  url: URL,
  headers: Headers,
): Promise<Response> {
  try {
    const ctx = await options.context(request, entry);
    const { parts, upload } = await checkRequest(entry, rawParams, url, request, options);
    const reply = await withUpload(upload, () =>
      handle({
        ...ctx,
        ...parts,
        request,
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
