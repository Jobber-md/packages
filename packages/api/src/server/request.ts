import type { Entry, Operation } from '../contract/contract.js';
import { check, isSchema } from '../contract/schema.js';
import type { Schema } from '../contract/schema.js';
import { jsonBody, MiB, readBytes } from './body.js';
import type { RequestOf } from './handler.js';
import { Refusal } from './options.js';
import type { Connection, Exchange, ApiOptions } from './options.js';
import { perRequest } from './per-request.js';
import { InvalidRequest, ServerRefusal } from './refusal.js';
import { openUpload } from './upload.js';
import type { Upload } from './upload.js';

/*
 * What the server knows of a request (its id, its connection) and reads of it: each part by its
 * operation's schemas.
 */

/** Each request the server answers, as it knows it: its id, and what its adapter gave. */
const exchanges = perRequest<Exchange>('exchange');

/**
 * What the server knows of a request it answers: its id, the caller's address and host, as the
 * adapter gave them. For the app's hooks and handlers; a programming error for a request the
 * server isn't answering.
 */
export function exchangeOf(request: Request): Exchange {
  const known = exchanges.get(request);

  if (!known) {
    throw new TypeError('The server is not answering this request');
  }

  return known;
}

/** A caller's id is taken only when it fits: visible ASCII, short, nothing a log line could break on. */
const FITTING_ID = /^[\x21-\x7e]{1,128}$/;

/**
 * The request's id, known to the server's hooks, set on its answer's headers. A request already
 * known keeps its id: an app gives it once, before the module whose server answers it.
 */
export function exchange(
  request: Request,
  connection: Connection | undefined,
  header: string,
  headers: Headers,
): void {
  const known = exchanges.get(request);

  if (known) {
    headers.set(header, known.id);

    return;
  }

  const given = request.headers.get(header);
  const id = given !== null && FITTING_ID.test(given) ? given : crypto.randomUUID();

  exchanges.set(request, { ...connection, id });
  headers.set(header, id);
}

/*
 * The request by its operation's schemas: a param that doesn't fit is a 404, a body over its
 * limit a 413, a JSON body of another type a 415, anything else a 400.
 */

export async function checkRequest(
  entry: Entry,
  rawParams: Record<string, string>,
  url: URL,
  request: Request,
  options: Pick<ApiOptions, 'limits'>,
): Promise<{ parts: RequestOf<Operation>; upload?: Upload }> {
  const { limits } = options;
  let params: unknown = rawParams;

  if (entry.params) {
    const checked = await check(entry.params, rawParams);

    if (!checked.ok) {
      throw new ServerRefusal(404);
    }

    params = checked.value;
  }

  const query = entry.query
    ? await checkPart(entry.query, queryObject(url.searchParams))
    : undefined;
  const headers = entry.headers
    ? await checkPart(entry.headers, Object.fromEntries(request.headers))
    : undefined;
  let body: unknown;
  let upload: Upload | undefined;

  if (isSchema(entry.body)) {
    body = await checkPart(entry.body, await jsonBody(request, options));
  } else if (entry.body && 'stream' in entry.body) {
    upload = await openUpload(request, entry.body, limits?.form ?? 10 * MiB);
    body = upload.parts;
  } else if (entry.body) {
    // `formData()`: an upload, multipart or urlencoded, read whole once it is within its limit.
    const bytes = await readBytes(request, limits?.form ?? 10 * MiB);
    const type = request.headers.get('content-type') ?? '';

    body = await new Response(bytes, { headers: { 'content-type': type } }).formData().catch(() => {
      throw new Refusal({ status: 400 });
    });
  }

  return {
    parts: { params, query, headers, body },
    ...(upload && { upload }),
  };
}

async function checkPart(schema: Schema, value: unknown): Promise<unknown> {
  const checked = await check(schema, value);

  if (!checked.ok) {
    throw new InvalidRequest(checked.issues);
  }

  return checked.value;
}

/** The query as a schema reads it: a key given once is a string, given again a list of strings. */
function queryObject(query: URLSearchParams): Record<string, string | string[]> {
  const values: Record<string, string | string[]> = {};

  for (const name of new Set(query.keys())) {
    const all = query.getAll(name);

    values[name] = all.length === 1 ? (all[0] as string) : all;
  }

  return values;
}
