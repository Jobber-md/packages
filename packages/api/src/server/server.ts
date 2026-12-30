import { undone } from './helpers.js';
import { rateHeaders } from './limits.js';
import { Refusal } from './options.js';
import type { RunOptions } from './options.js';
import { problemResponse, refuse, statusProblem } from './refusal.js';
import { checkRequest } from './request.js';
import { answer } from './response.js';
import type { Bound, Found } from './router.js';
import type { Upload } from './upload.js';

/*
 * An operation run: its module's middleware, its request checked, its own middleware, its
 * handler, its duties and its answer; a request no operation takes, answered as the app answers
 * it.
 */

/** The operation a request found, run through its middleware and handler; a HEAD without the body. */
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

/** Where a route's chain checks the request's parts: after the module's middleware, before its own. */
const check = Symbol('check');

/**
 * The route's chain: the module's middleware, the request's parts checked, its own middleware,
 * the handler, its duties and its answer. A refusal anywhere is answered as its operation
 * declares it; a `wrap` gets it back from `next` as a response.
 */
async function run(
  bound: Bound,
  rawParams: Record<string, string>,
  request: Request,
  url: URL,
  headers: Headers,
): Promise<Response> {
  const { options, entry, route } = bound;
  const chain = [...route.before, check, ...route.after] as const;

  const answered = async (error: unknown) => {
    rateHeaders(request, headers);

    return refuse(options, entry, error, request, headers);
  };

  const from = async (index: number, input: object): Promise<Response> => {
    const step = chain[index];

    if (step === undefined) {
      return handled(bound, request, headers, input);
    }

    if (step === check) {
      const { parts, upload } = await checkRequest(entry, rawParams, url, request, options);

      return withUpload(upload, () => from(index + 1, { ...input, ...parts }));
    }

    if (step.kind === 'wrap') {
      return step.run(input, () => from(index + 1, input).catch(answered));
    }

    const added = await step.run(input);

    return from(index + 1, added ? { ...input, ...added } : input);
  };

  try {
    return await from(0, { request, entry, responseHeaders: headers });
  } catch (error) {
    return answered(error);
  }
}

/** The handler, its duties and its answer. */
async function handled(
  { options, entry, route }: Bound,
  request: Request,
  headers: Headers,
  input: object,
): Promise<Response> {
  const reply = await route.handle({
    ...input,
    response: (status: number, body?: unknown) => ({ status, body }),
    fail: (status: number, code: string, more?: object) => {
      throw new Refusal({ ...more, status, code });
    },
  } as never);

  const owed = undone(request);

  if (owed.length > 0) {
    throw new Error(`The handler of ${entry.address} didn't do its duty: ${owed.join(', ')}`);
  }

  rateHeaders(request, headers);

  return answer(options, entry, reply, headers, request);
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
