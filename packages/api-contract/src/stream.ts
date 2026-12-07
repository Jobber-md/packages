import type { EventData } from './contract.js';
import { fillPath, joinHeaders, joinUrl, queryString } from './http.js';
import { check, isSchema } from './schema.js';
import { createSseReader } from './sse.js';
import type {
  AnyContract,
  At,
  CallArgs,
  EventDataOf,
  EventsOf,
  Resolved,
  StreamPathsOf,
} from './types.js';

/*
 * Server-sent events of a contract, `@jobber-space/api-contract/stream`: a GET whose success is
 * `stream({ … })`, kept open.
 *
 *   const open = createStreamClient<typeof api>({ baseUrl: '/api' });
 *   const close = open('/companies/:company/events', {
 *     params: { company },
 *     events: { campaign: (data) => … },
 *   });
 *
 * A drop, or a refusal that may pass (5xx, 408, 429), is reopened after 3 s, doubling up to a
 * minute and spread by a fifth either way, so tabs don't come back together; the server's
 * `retry:` and `Retry-After` are honoured and `Last-Event-ID` is sent back. A refusal that
 * waiting doesn't cure (any other 4xx) closes the stream. In a browser it is reopened at once
 * when the network comes back, closed in a tab hidden for a minute and opened again when it is
 * shown, and reopened after a minute without a byte: the server sends at least a comment more
 * often than that. An event whose data isn't JSON, or not what its schema says, is dropped.
 */

const FIRST_REOPEN_MS = 3000;
const LAST_REOPEN_MS = 60_000;
const IDLE_REOPEN_MS = 60_000;
const HIDDEN_CLOSE_MS = 60_000;
const JITTER = 0.2;

const isFinal = (status: number) =>
  status >= 400 && status < 500 && status !== 408 && status !== 429;

const jittered = (ms: number) => ms * (1 - JITTER + Math.random() * 2 * JITTER);

const retryAfterMs = (response: Response): number | undefined => {
  const seconds = Number(response.headers.get('retry-after'));

  return Number.isFinite(seconds) && seconds > 0 ? seconds * 1000 : undefined;
};

export interface StreamClientOptions<C extends AnyContract> {
  readonly baseUrl: string;
  /** Asked at each opening; a call's own headers win over them. */
  readonly headers?: () => HeadersInit | Promise<HeadersInit>;
  readonly fetch?: typeof fetch;
  /** The contract, to check each event's data by its schema; without it the data is taken as it comes. */
  readonly validate?: C;
}

type Handlers<E> = {
  readonly [N in keyof E]?: E[N] extends EventData ? (data: EventDataOf<E[N]>) => void : never;
};

/** What opening a stream takes: its params, query and headers as a call's, and a handler per event. */
export type StreamCall<X, Provided extends string> = X extends Resolved
  ? Omit<NonNullable<CallArgs<X, Provided>[0]>, 'body' | 'signal' | 'init'> & {
      readonly events: Handlers<EventsOf<X>>;
      /** The stream opened, the first time or again. */
      readonly onOpen?: () => void;
      /** An open stream was lost: once per loss, not per failed reopening. */
      readonly onLost?: () => void;
    }
  : never;

export type StreamClient<C extends AnyContract, Provided extends string = never> = <
  Path extends StreamPathsOf<C>,
>(
  path: Path,
  input: StreamCall<At<C, 'GET', Path>, Provided>,
) => () => void;

interface LooseInput {
  readonly params?: object;
  readonly query?: object;
  readonly headers?: object;
  readonly events: Readonly<Record<string, ((data: unknown) => void) | undefined>>;
  readonly onOpen?: () => void;
  readonly onLost?: () => void;
}

/** Opens streams of the contract `C`; each call returns the function that closes its stream. */
export function createStreamClient<C extends AnyContract, Provided extends string = never>(
  options: StreamClientOptions<C>,
): StreamClient<C, Provided> {
  const fetchImpl = options.fetch ?? globalThis.fetch;

  const open = (path: string, input: LooseInput) => {
    const schemas = eventSchemas(options.validate, path);
    const url = joinUrl(options.baseUrl, fillPath(path, input.params), queryString(input.query));
    const closing = new AbortController();
    const signal = closing.signal;

    let attempt: AbortController | undefined;
    let nudge: (() => void) | undefined;
    let paused = false;
    let hiddenTimer: ReturnType<typeof setTimeout> | undefined;

    // A wait that ends on its own timer, on `nudge`, or when the stream is closed.
    const sleep = (ms?: number) =>
      new Promise<void>((resolve) => {
        const timer = ms === undefined ? undefined : setTimeout(done, ms);

        function done() {
          clearTimeout(timer);
          signal.removeEventListener('abort', done);
          nudge = undefined;
          resolve();
        }

        nudge = done;
        signal.addEventListener('abort', done, { once: true });
      });

    const onOnline = () => nudge?.();

    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        hiddenTimer = setTimeout(() => {
          paused = true;
          attempt?.abort();
        }, HIDDEN_CLOSE_MS);

        return;
      }

      clearTimeout(hiddenTimer);

      if (paused) {
        paused = false;
        nudge?.();
      }
    };

    // On a server or in a worker there is no page to watch: the timers alone keep the stream.
    const inPage = typeof window !== 'undefined' && typeof document !== 'undefined';

    if (inPage) {
      window.addEventListener('online', onOnline);
      document.addEventListener('visibilitychange', onVisibility);
    }

    signal.addEventListener(
      'abort',
      () => {
        clearTimeout(hiddenTimer);

        if (inPage) {
          window.removeEventListener('online', onOnline);
          document.removeEventListener('visibilitychange', onVisibility);
        }
      },
      { once: true },
    );

    const dispatch = async (name: string, data: string) => {
      const handle = input.events[name];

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

    const run = async () => {
      let delay = FIRST_REOPEN_MS;
      let serverRetry: number | undefined;
      let lastId: string | undefined;
      let heard = false;

      while (!signal.aborted) {
        if (paused) {
          await sleep();
          continue;
        }

        let final = false;
        let waitAtLeast = 0;
        let idleTimer: ReturnType<typeof setTimeout> | undefined;

        try {
          attempt = new AbortController();
          const current = attempt;
          const headers = await joinHeaders(options.headers, input.headers);

          headers.set('accept', 'text/event-stream');

          if (lastId !== undefined) {
            headers.set('last-event-id', lastId);
          }

          const response = await fetchImpl(url, {
            headers,
            signal: AbortSignal.any([signal, current.signal]),
          });

          if (!response.ok || !response.body) {
            final = isFinal(response.status);
            waitAtLeast = retryAfterMs(response) ?? 0;
            throw new Error(`${url}: ${String(response.status)}`);
          }

          const feed = createSseReader({
            onId: (id) => {
              lastId = id;
            },
            onRetry: (ms) => {
              serverRetry = ms;
              delay = ms;
            },
            // One after another: a schema may check asynchronously, and the order is the server's.
            onEvent: (message) => {
              queue = queue.then(() => dispatch(message.event, message.data));
            },
          });

          delay = serverRetry ?? FIRST_REOPEN_MS;
          heard = true;
          input.onOpen?.();

          const armIdle = () => {
            clearTimeout(idleTimer);
            idleTimer = setTimeout(() => current.abort(), IDLE_REOPEN_MS);
          };

          armIdle();
          const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();

          for (;;) {
            const chunk = await reader.read();

            if (chunk.done) {
              break;
            }

            armIdle();
            feed(chunk.value);
          }
        } catch {
          // A failed attempt is reopened below, unless its refusal is final.
        } finally {
          clearTimeout(idleTimer);
        }

        if (signal.aborted) {
          return;
        }

        if (heard) {
          heard = false;
          input.onLost?.();
        }

        if (final) {
          closing.abort();
          return;
        }

        if (paused) {
          continue;
        }

        await sleep(jittered(Math.max(delay, waitAtLeast)));
        delay = Math.min(delay * 2, LAST_REOPEN_MS);
      }
    };

    void run();

    return () => closing.abort();
  };

  return open as unknown as StreamClient<C, Provided>;
}

/** The schemas of a stream's events by name, when the client checks; `undefined` when it doesn't. */
function eventSchemas(
  contract: AnyContract | undefined,
  path: string,
): Readonly<Record<string, EventData>> | undefined {
  if (!contract) {
    return undefined;
  }

  const entry = contract.operations[`GET ${path}`];

  if (!entry) {
    throw new TypeError(`GET ${path} isn't an operation of the contract`);
  }

  for (const [status, body] of Object.entries(entry.responses)) {
    if (status.startsWith('2') && !isSchema(body) && body.kind === 'stream') {
      return body.events;
    }
  }

  throw new TypeError(`GET ${path} doesn't answer a stream of events`);
}
