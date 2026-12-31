import { bodyOf } from './light-request.js';
import type { ApiOptions } from './options.js';
import { perRequest } from './per-request.js';
import { InvalidRequest, ServerRefusal } from './refusal.js';

/* A request's body read whole: its bytes counted as they come, and JSON of them. */

export const MiB = 1024 * 1024;

/**
 * The body's bytes, counted as they come: a 413 as soon as they pass the limit, so a body that
 * says it is small and isn't (or says nothing) is cut there too.
 */
export async function readBytes(request: Request, limit: number): Promise<Uint8Array<ArrayBuffer>> {
  const declared = Number(request.headers.get('content-length'));

  if (declared > limit) {
    throw new ServerRefusal(413);
  }

  const source = bodyOf(request);
  const chunks: Uint8Array[] = [];
  let size = 0;

  for (let chunk = await source?.next(); chunk; chunk = await source?.next()) {
    size += chunk.byteLength;

    if (size > limit) {
      await source?.stop();

      throw new ServerRefusal(413);
    }

    chunks.push(chunk);
  }

  return Buffer.concat(chunks, size);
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

const decoder = new TextDecoder();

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

  const text = decoder.decode(bytes);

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
