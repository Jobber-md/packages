import type { Bytes, Entry, Events } from '../contract/contract.js';
import { check } from '../contract/schema.js';
import type { Issue } from '../contract/schema.js';
import type { BodyIn } from '../contract/types.js';
import { EVENT_STREAM, writeComment, writeEvent } from '../sse.js';
import type { Reply } from './handler.js';
import { responseOf } from './light-response.js';
import type { RunOptions } from './options.js';
import { refuse } from './refusal.js';
import { iterableSource, started } from './source.js';

/* The answer: a success checked by its status's schema, a file, a stream of events. */

/** The handler's answer, checked: its status declared, its body passing the status's schema. */
export async function answer(
  options: RunOptions,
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
    // A header the handler set, a `Blob`'s own type, or bytes of no known kind.
    if (!headers.has('content-type')) {
      const type = reply.body instanceof Blob ? reply.body.type : '';

      headers.set('content-type', type || 'application/octet-stream');
    }

    return bytesResponse(options, entry, reply, headers, request);
  }

  if (declared.kind === 'stream') {
    return eventStream(options, entry, declared.events, reply, headers, request);
  }

  const checked = await check(declared.schema, reply.body);

  if (!checked.ok) {
    return notAllowed(checked.issues);
  }

  return jsonResponse(request, reply.status, checked.value, headers);
}

function jsonResponse(request: Request, status: number, body: unknown, headers: Headers): Response {
  headers.set('content-type', 'application/json');

  return responseOf(request, JSON.stringify(body), status, headers);
}

/** A file: text or bytes at once, a `Blob` with its size, anything read as it is sent piece by piece. */
async function bytesResponse(
  options: RunOptions,
  entry: Entry,
  reply: Reply,
  headers: Headers,
  request: Request,
): Promise<Response> {
  const body = reply.body as BodyIn<Bytes>;

  if (typeof body === 'string' || body instanceof Uint8Array || body instanceof Blob) {
    return responseOf(request, body, reply.status, headers);
  }

  if (body instanceof ReadableStream || !(Symbol.asyncIterator in body)) {
    return new Response(body, { status: reply.status, headers });
  }

  // Its first piece is read before the answer starts: a file that isn't there is a 500, not a
  // success cut short. Until then an error is the handler's own, and reported as one.
  let sending = false;
  const source = await started(
    iterableSource(
      body,
      (piece) => piece,
      (error) => {
        if (sending) {
          options.report?.({ kind: 'error', entry, error }, request);
        }
      },
    ),
  );

  sending = true;

  return responseOf(request, source, reply.status, headers);
}

/** An `AsyncIterable` of events as `text/event-stream`, each event's data checked by its schema. */
function eventStream(
  options: RunOptions,
  entry: Entry,
  declared: Events,
  reply: Reply,
  headers: Headers,
  request: Request,
): Response {
  // An event the contract doesn't allow is left out, with a report.
  const dropped = (issues: readonly Issue[]) => {
    options.report?.({ kind: 'invalid-answer', entry, status: reply.status, issues }, request);

    return undefined;
  };

  const source = iterableSource(
    reply.body as AsyncIterable<{ event: string; data: unknown }>,
    async ({ event, data }) => {
      const schema = declared[event];

      if (schema === undefined) {
        return dropped([{ message: `The event "${event}" isn't in the contract`, path: [] }]);
      }

      const checked = await check(schema, data);

      return checked.ok
        ? writeEvent(event, JSON.stringify(checked.value))
        : dropped(checked.issues);
    },
    (error) => options.report?.({ kind: 'error', entry, error }, request),
    { text: writeComment('keep-alive'), ms: options.keepAliveMs ?? 25_000 },
  );

  headers.set('content-type', EVENT_STREAM);
  headers.set('cache-control', 'no-store');

  return responseOf(request, source, reply.status, headers);
}
