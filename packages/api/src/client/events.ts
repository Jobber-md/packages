import type { EventData, HttpMethod } from '../contract/contract.js';
import { entryAt } from '../contract/entries.js';
import { check } from '../contract/schema.js';
import type { AnyApi } from '../contract/types.js';
import { createSseReader } from '../sse.js';
import { settle } from './answer.js';
import type { AnySuccess } from './answer.js';
import { networkFailure } from './send.js';
import type { CallSettings, Handlers } from './send.js';
import type { Failure } from './types.js';

/* A stream's events handed to their handlers, a call's or a subscription's; a call's read to its end. */

/**
 * A function that hands each event to its handler, one after another in the server's order: its
 * data parsed as JSON and, on a client that checks, passed through the event's schema. An event
 * whose data isn't JSON, or isn't what its schema says, is dropped; so is one the contract
 * doesn't name, on a client that checks, and every one once `signal` is aborted. What a handler throws goes to `onError`, and the next
 * event to its handler all the same. `settled()` waits for the events handed so far.
 */
export function eventDispatcher(
  schemas: Readonly<Record<string, EventData>> | undefined,
  handlers: Handlers,
  signal: AbortSignal,
  onError: (error: unknown) => void,
) {
  const dispatch = async (name: string, data: string) => {
    const handle = handlers[name];

    // Events read before the stream was closed wait in the queue: once it is, none is handed on.
    if (!handle || signal.aborted) {
      return;
    }

    let json: unknown;

    try {
      json = JSON.parse(data);
    } catch {
      return;
    }

    const schema = schemas?.[name];

    if (schema === undefined) {
      // A checking client knows every event: one the contract doesn't name is dropped.
      if (!schemas) {
        handle(json);
      }

      return;
    }

    const checked = await check(schema, json);

    if (checked.ok && !signal.aborted) {
      handle(checked.value);
    }
  };

  let queue = Promise.resolve();

  return {
    // One after another: a schema may check asynchronously, and the order is the server's. The
    // queue never rejects: one failed handler would otherwise silence every event after it.
    push: (event: { readonly event: string; readonly data: string }) => {
      queue = queue.then(() => dispatch(event.event, event.data)).catch(onError);
    },
    settled: () => queue,
  };
}

/** The schemas of a stream's events by name, when the client checks; `undefined` when it doesn't. */
export function eventSchemas(
  api: AnyApi | undefined,
  method: HttpMethod,
  path: string,
): Readonly<Record<string, EventData>> | undefined {
  if (!api) {
    return undefined;
  }

  for (const declared of Object.values(entryAt(api, method, path).answers)) {
    if (declared.kind === 'stream') {
      return declared.events;
    }
  }

  throw new TypeError(`${method} ${path} doesn't answer a stream of events`);
}

/**
 * A call's stream read to its end, each event handed to its handler. The result comes when it
 * ends: a success with nothing in it, since the events went to their handlers; a stream the
 * network cut is a `network` failure after the events that came. A stopped one rejects, and so
 * does one whose handler threw, with the first error, once every event is handed on.
 */
export async function readEvents(
  settings: CallSettings,
  response: Response & { readonly body: ReadableStream<Uint8Array> },
  schemas: Readonly<Record<string, EventData>> | undefined,
  handlers: Handlers,
  signal: AbortSignal | undefined,
): Promise<AnySuccess | Failure> {
  let thrown: { readonly error: unknown } | undefined;
  const events = eventDispatcher(
    schemas,
    handlers,
    signal ?? new AbortController().signal,
    (error) => {
      thrown ??= { error };
    },
  );
  const feed = createSseReader({ onEvent: events.push });
  // A handler's error is the caller's, as if the handler had been called by its own code.
  const settled = async () => {
    await events.settled();

    if (thrown) {
      throw thrown.error;
    }
  };

  try {
    const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();

    for (;;) {
      const chunk = await reader.read();

      if (chunk.done) {
        break;
      }

      feed(chunk.value);
    }
  } catch (error) {
    const failure = networkFailure(error, signal);

    await settled();

    return settle(settings, failure);
  }

  await settled();

  return { ok: true, status: response.status, data: undefined };
}
