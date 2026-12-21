import type { Entry, Operation } from '../contract/contract.js';
import { check, isSchema } from '../contract/schema.js';
import type { Schema } from '../contract/schema.js';
import type { RequestOf } from './handler.js';
import { Refusal } from './options.js';
import type { Connection, Exchange, ApiOptions } from './options.js';
import { perRequest } from './per-request.js';
import { InvalidRequest, ServerRefusal } from './response.js';
import { openUpload } from './upload.js';
import type { Upload } from './upload.js';

/*
 * What the server knows of a request (its id, its connection) and reads of it: each part by its
 * operation's schemas, a body counted as it comes.
 */

const MiB = 1024 * 1024;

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
    upload = await openUpload(request, entry.body, limits?.form ?? 10 * MiB, readBytes);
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

/**
 * Where an adapter's request offers its body's bytes, read within a limit and with no stream
 * between: `undefined` once they pass it. Any other request is read by its stream.
 */
const BYTES = Symbol.for('@jobber-space/api/bytes');

interface Readable {
  readonly [BYTES]?: (limit: number) => Promise<Uint8Array<ArrayBuffer> | undefined>;
}

/**
 * The body's bytes, counted as they come: a 413 as soon as they pass the limit, so a body that
 * says it is small and isn't (or says nothing) is cut there too.
 */
async function readBytes(request: Request, limit: number): Promise<Uint8Array<ArrayBuffer>> {
  const declared = Number(request.headers.get('content-length'));

  if (declared > limit) {
    throw new ServerRefusal(413);
  }

  const direct = (request as Readable)[BYTES];

  if (direct) {
    const bytes = await direct(limit);

    if (!bytes) {
      throw new ServerRefusal(413);
    }

    return bytes;
  }

  const chunks: Uint8Array[] = [];
  let size = 0;

  if (request.body) {
    const reader = request.body.getReader();

    for (;;) {
      const { done, value } = await reader.read();

      if (done) {
        break;
      }

      size += value.byteLength;

      if (size > limit) {
        await reader.cancel();

        throw new ServerRefusal(413);
      }

      chunks.push(value);
    }
  }

  const bytes = new Uint8Array(size);
  let offset = 0;

  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return bytes;
}

/** Each request's JSON body, read once: a macro that reads it reads what its operation will. */
const bodies = perRequest<Promise<unknown>>('body');

/**
 * The request's JSON body as read, before its schema: within its limit, of a JSON type,
 * `undefined` when there is none. Read once, however many ask.
 */
export function jsonBody(request: Request, options: Pick<ApiOptions, 'limits'>): Promise<unknown> {
  let read = bodies.get(request);

  if (!read) {
    read = readJson(request, options.limits?.json ?? MiB);
    bodies.set(request, read);
  }

  return read;
}

/** A JSON body's media type: `application/json`, or a type of its own over JSON (`+json`). */
const JSON_TYPE = /^application\/(?:[\w.+-]+\+)?json\s*(?:;|$)/i;

/**
 * A JSON body, read within its limit: `undefined` when there is none. A body of another type is
 * a 415, so a form a page posts from another site (`text/plain`, which asks no preflight) is
 * never read as JSON. A key that would reach an object's prototype as it is copied (`__proto__`,
 * a `constructor` with a `prototype`) is a 400.
 */
async function readJson(request: Request, limit: number): Promise<unknown> {
  const bytes = await readBytes(request, limit);

  if (bytes.byteLength === 0) {
    return undefined;
  }

  if (!JSON_TYPE.test(request.headers.get('content-type') ?? '')) {
    throw new ServerRefusal(415);
  }

  const text = new TextDecoder().decode(bytes);

  if (text.trim() === '') {
    return undefined;
  }

  let parsed: unknown;

  try {
    parsed = JSON.parse(text) as unknown;
  } catch {
    throw new InvalidRequest([{ message: 'The body is not JSON', path: [] }]);
  }

  const poisoned = prototypeKey(parsed);

  if (poisoned) {
    throw new InvalidRequest([
      { message: 'The body has a key that reaches a prototype', path: poisoned },
    ]);
  }

  return parsed;
}

/**
 * The path of the first key that would reach a prototype as the value is copied, if any. Walked
 * without recursion: a body nested a few thousand deep, which `JSON.parse` takes, would otherwise
 * overflow the stack and answer a 500 to anyone who sends one.
 */
function prototypeKey(value: unknown): (string | number)[] | undefined {
  // Each node keeps its parent, so a path is built only for the key found.
  interface Node {
    readonly value: unknown;
    readonly key?: string | number;
    readonly parent?: Node;
  }

  const pathOf = (node: Node) => {
    const path: (string | number)[] = [];

    for (let at: Node | undefined = node; at?.key !== undefined; at = at.parent) {
      path.unshift(at.key);
    }

    return path;
  };
  const pending: Node[] = [{ value }];

  for (let node = pending.pop(); node; node = pending.pop()) {
    const { value: current } = node;

    if (typeof current !== 'object' || current === null) {
      continue;
    }

    for (const [key, item] of Object.entries(current)) {
      const child: Node = {
        value: item,
        key: Array.isArray(current) ? Number(key) : key,
        parent: node,
      };

      if (
        key === '__proto__' ||
        (key === 'constructor' && typeof item === 'object' && item !== null && 'prototype' in item)
      ) {
        return pathOf(child);
      }

      pending.push(child);
    }
  }

  return undefined;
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
