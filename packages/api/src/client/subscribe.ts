import type { AnyApi, At, OperationsOf, StreamPathsOf } from '../contract/types.js';
import { createSseReader, EVENT_STREAM, isEventStream } from '../sse.js';
import { settingsOf } from './client.js';
import type { Client } from './client.js';
import { eventDispatcher, eventSchemas } from './events.js';
import { send } from './send.js';
import type { Handlers, Sent } from './send.js';
import type { CallInput } from './types.js';
import { fillPath } from './url.js';

/*
 * A stream of events kept open: a GET whose success is `stream({ … })`, subscribed to by a
 * client, whose address, headers, `cookies`, `init`, `fetch`, `onResponse` and `validate` it
 * takes.
 *
 *   const http = defineClient<typeof api>()({ baseUrl: '/api' });
 *   const close = subscribe(http, '/companies/:company/events', {
 *     params: { company },
 *     events: { campaign: (data) => … },
 *   });
 *
 * A drop, or a refusal that may pass (5xx, 408, 429), is reopened after 3 s, doubling up to a
 * minute (`reopen` changes each wait) and spread by a fifth either way, so tabs don't come back
 * together; the server's `retry:` and `Retry-After` are honoured and `Last-Event-ID` is sent
 * back; so is a success that isn't `text/event-stream` (a proxy's page). A refusal that waiting
 * doesn't cure (any other 4xx), a 204 (the server's "nothing to follow"), or a request a checking
 * client refuses, closes the stream. In a browser it is reopened at once when the network comes
 * back, closed in a tab hidden for a minute and opened again when it is shown, and reopened after
 * a minute without a byte, or without an answer: the server sends at least a comment more often
 * than that. An event whose data isn't JSON, or not what its schema says, is dropped, and none is
 * handed on once the stream is closed. A handler that throws stops no other event: the error
 * goes to `onError`, or is reported as an event listener's; so does what the client's `headers`,
 * `cookies` or `onResponse` throws, and the stream is tried again.
 *
 * A stream read once, to its end (an AI's reply, a job's progress), is a call of the client
 * itself: `http.post(path, { body, events })`. A page that keeps no stream open imports no
 * `subscribe`, so its bundle carries none of this.
 */

const JITTER = 0.2;

/**
 * An error no one asked for, reported as an event listener's is: by `reportError` where there is
 * one (a browser's console, `window.onerror`), else thrown from a timer, an uncaught error.
 */
function reportLater(error: unknown): void {
  if (typeof globalThis.reportError === 'function') {
    globalThis.reportError(error);
    return;
  }

  setTimeout(() => {
    throw error;
  });
}

const isFinal = (status: number) =>
  status >= 400 && status < 500 && status !== 408 && status !== 429;

const jittered = (ms: number) => ms * (1 - JITTER + Math.random() * 2 * JITTER);

const retryAfterMs = (response: Response): number | undefined => {
  const seconds = Number(response.headers.get('retry-after'));

  return Number.isFinite(seconds) && seconds > 0 ? seconds * 1000 : undefined;
};

export interface Reopen {
  /** The first wait after a drop, doubled after each failed reopening. Defaults to 3 s. */
  readonly firstMs?: number;
  /** The longest wait. Defaults to a minute. */
  readonly lastMs?: number;
  /**
   * A stream without a byte for this long, or a request without an answer, is reopened: the
   * server sends a comment more often. Defaults to a minute.
   */
  readonly idleMs?: number;
  /** A stream in a tab hidden for this long is closed until the tab is shown. Defaults to a minute. */
  readonly hiddenMs?: number;
}

/**
 * What a subscription takes: its params, query, headers and a handler per event, as a call's;
 * when it opens and is lost; and when it is reopened.
 */
export type SubscribeInput<O> = Omit<CallInput<O>, 'body' | 'signal' | 'init'> & {
  /** The stream opened, the first time or again. */
  readonly onOpen?: () => void;
  /** An open stream was lost: once per loss, not per failed reopening. */
  readonly onLost?: () => void;
  /**
   * What an event's handler threw, the next event going to its handler all the same; or what the
   * client's `headers`, `cookies` or `onResponse` threw, the stream tried again. Without it the error is
   * reported as an event listener's is: `reportError` in a browser, an uncaught error where there
   * is none.
   */
  readonly onError?: (error: unknown) => void;
  /** When it is reopened and closed; each has a default. */
  readonly reopen?: Reopen;
};

/**
 * The paths of an API's streams, those `subscribe` opens: for a function of the app's own that
 * opens one, `(path: StreamPathOf<typeof api>) => …`.
 */
export type StreamPathOf<A extends AnyApi> = StreamPathsOf<OperationsOf<A>>;

/** What `subscribe` takes for a stream of an API, by its path. */
export type SubscribeInputOf<A extends AnyApi, Path extends StreamPathOf<A>> = SubscribeInput<
  At<A, 'GET', Path>
>;

interface LooseInput {
  readonly params?: object;
  readonly query?: object;
  readonly headers?: object;
  readonly events: Handlers;
  readonly onOpen?: () => void;
  readonly onLost?: () => void;
  readonly onError?: (error: unknown) => void;
  readonly reopen?: Reopen;
}

/** A stream of the client's API kept open; returns the function that closes it. */
export function subscribe<
  const A extends AnyApi,
  E,
  T extends boolean,
  const Path extends StreamPathsOf<OperationsOf<A>>,
>(
  client: Client<A, E, T>,
  path: Path,
  input: NoInfer<SubscribeInput<At<A, 'GET', Path>>>,
): () => void;

export function subscribe(client: object, path: string, given: unknown): () => void {
  const input = given as LooseInput;
  const settings = settingsOf(client);
  const firstMs = input.reopen?.firstMs ?? 3000;
  const lastMs = input.reopen?.lastMs ?? 60_000;
  const idleMs = input.reopen?.idleMs ?? 60_000;
  const hiddenMs = input.reopen?.hiddenMs ?? 60_000;

  // A programming error (an address outside the contracts, a missing param) throws here, at
  // once, rather than in a stream that would reopen forever.
  const schemas = eventSchemas(settings.validate, 'GET', path);

  fillPath(path, input.params);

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
      }, hiddenMs);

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

  const onError = input.onError ?? reportLater;
  const events = eventDispatcher(schemas, input.events, signal, onError);

  const run = async () => {
    let delay = firstMs;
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

        // A request unanswered as long as a silent stream is given up too: a connection a
        // sleeping laptop left half open would otherwise hold the subscription for good.
        const armIdle = () => {
          clearTimeout(idleTimer);
          idleTimer = setTimeout(() => current.abort(), idleMs);
        };

        armIdle();

        let sent: Sent;

        try {
          sent = await send(
            settings,
            'GET',
            path,
            {
              params: input.params,
              query: input.query,
              headers: { ...input.headers, 'last-event-id': lastId },
              signal: AbortSignal.any([signal, current.signal]),
            },
            EVENT_STREAM,
          );
        } catch (error) {
          // Not aborted nor the network's, the request was stopped by the client's own
          // `headers`, `fetch` or `onResponse`: a bug, or a session that may come back,
          // reported and tried again.
          if (!current.signal.aborted && !signal.aborted) {
            onError(error);
          }

          throw error;
        }

        if ('failure' in sent) {
          // A request the client refuses is refused again on every try.
          final = sent.failure.kind === 'invalid';
          throw new Error(sent.failure.kind);
        }

        const { response } = sent;

        // 204 is the server's word that there is nothing to follow, as for an `EventSource`.
        if (response.status === 204) {
          final = true;
          throw new Error(`${path}: 204`);
        }

        if (!response.ok || !response.body) {
          final = isFinal(response.status);
          waitAtLeast = retryAfterMs(response) ?? 0;
          throw new Error(`${path}: ${String(response.status)}`);
        }

        // A success that isn't a stream (a proxy's page, a portal's login) opens nothing: it may
        // pass, so it is tried again as a drop is.
        if (!isEventStream(response.headers.get('content-type'))) {
          await response.body.cancel();
          throw new Error(`${path}: not ${EVENT_STREAM}`);
        }

        const feed = createSseReader({
          // An empty id forgets the last: no `Last-Event-ID` is sent back.
          onId: (id) => {
            lastId = id === '' ? undefined : id;
          },
          onRetry: (ms) => {
            serverRetry = ms;
            delay = ms;
          },
          onEvent: events.push,
        });

        delay = serverRetry ?? firstMs;
        heard = true;
        input.onOpen?.();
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
      delay = Math.min(delay * 2, lastMs);
    }
  };

  void run();

  return () => closing.abort();
}
