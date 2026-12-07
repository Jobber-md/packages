import { bodyKind } from './contract.js';
import type { EventData, EventStream, HttpMethod } from './contract.js';
import { check, isSchema } from './schema.js';
import type { AnyApi } from './types.js';

/*
 * What both stream clients share: an event's data handed to its handler, parsed and checked.
 * Internal: `/stream` exports the clients built on it.
 */

export type Handlers = Readonly<Record<string, ((data: unknown) => void) | undefined>>;

/**
 * A function that hands each event to its handler, one after another in the server's order: its
 * data parsed as JSON and, on a client that checks, passed through the event's schema. An event
 * whose data isn't JSON, or isn't what its schema says, is dropped; so is one the contract
 * doesn't name, on a client that checks. `settled()` waits for the events handed so far.
 */
export function eventDispatcher(
  schemas: Readonly<Record<string, EventData>> | undefined,
  handlers: Handlers,
  signal: AbortSignal,
) {
  const dispatch = async (name: string, data: string) => {
    const handle = handlers[name];

    if (!handle) {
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

    if (!isSchema(schema)) {
      handle(json);
      return;
    }

    const checked = await check(schema, json);

    if (checked.ok && !signal.aborted) {
      handle(checked.value);
    }
  };

  let queue = Promise.resolve();

  return {
    // One after another: a schema may check asynchronously, and the order is the server's.
    push: (event: { readonly event: string; readonly data: string }) => {
      queue = queue.then(() => dispatch(event.event, event.data));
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

  const entry = api.operations[`${method} ${path}`];

  if (!entry) {
    throw new TypeError(`${method} ${path} isn't an operation of the contracts`);
  }

  for (const [status, body] of Object.entries(entry.response)) {
    if (status.startsWith('2') && bodyKind(body) === 'stream') {
      return (body as EventStream).events;
    }
  }

  throw new TypeError(`${method} ${path} doesn't answer a stream of events`);
}
