/* What a handler answers with, and what it must do: a stream from a callback, a file's name, a duty. */

/* Events from a callback. */

/** An event as a stream's handler gives it: its name and its data. */
interface AnyEvent {
  readonly event: string;
  readonly data: unknown;
}

/** Sends an event of the stream, by its name: its data as the contract takes it. */
export type Emit<T extends AnyEvent> = <const N extends T['event']>(
  event: N,
  data: Extract<T, { readonly event: N }>['data'],
) => void;

/**
 * Where a stream's events come from, started at its first read.
 *
 * - `emit` sends an event; `signal` aborts once the client left or the stream ended.
 * - `end()` ends the stream, and `end(error)` ends it with an error.
 * - What it returns ends the stream too: a promise once it settles, its error with it. A
 *   function keeps it open until the client leaves, and is called then: a subscription's
 *   `unsubscribe`.
 */
export type EventSource<T extends AnyEvent> = (
  emit: Emit<T>,
  signal: AbortSignal,
  end: (error?: unknown) => void,
) => void | (() => void) | Promise<void>;

/**
 * A stream of events from a callback: a model's answer in parts, a broker's messages. The
 * source starts at the stream's first read and stops once the client leaves. What it emits
 * waits in order until it is sent: a source that emits faster than the client reads keeps it
 * all.
 *
 *   .get('/flows/:flow/answer', ({ response }) =>
 *     response(200, events((emit, signal) => model.answer({ signal, onToken: (text) => emit('token', { text }) }))))
 */
export function events<T extends AnyEvent>(source: EventSource<T>): AsyncIterable<T> {
  return {
    [Symbol.asyncIterator]() {
      const queue: T[] = [];
      const controller = new AbortController();
      let started = false;
      let ended = false;
      let failure: { readonly error: unknown } | undefined;
      let wake: (() => void) | undefined;
      let cleanup: (() => void) | undefined;

      const notify = () => {
        wake?.();
        wake = undefined;
      };

      const finish = (failed: boolean, error?: unknown) => {
        if (ended) {
          return;
        }

        ended = true;

        if (failed) {
          failure = { error };
        }

        notify();
      };

      // The source is told to stop once, whether the client left or the stream ended.
      const close = () => {
        if (controller.signal.aborted) {
          return;
        }

        controller.abort();
        cleanup?.();
      };

      const emit = ((event: string, data: unknown) => {
        if (!ended) {
          queue.push({ event, data } as T);
          notify();
        }
      }) as Emit<T>;

      const end = (...error: unknown[]) => finish(error.length > 0, error[0]);

      const start = () => {
        started = true;

        try {
          const result = source(emit, controller.signal, end);

          if (typeof result === 'function') {
            cleanup = result;
          } else if (result) {
            result.then(
              () => finish(false),
              (error: unknown) => finish(true, error),
            );
          }
        } catch (error) {
          finish(true, error);
        }
      };

      return {
        async next(): Promise<IteratorResult<T>> {
          if (!started) {
            start();
          }

          for (;;) {
            const value = queue.shift();

            if (value !== undefined) {
              return { done: false, value };
            }

            if (ended) {
              close();

              if (failure) {
                throw failure.error;
              }

              return { done: true, value: undefined };
            }

            await new Promise<void>((resolve) => {
              wake = resolve;
            });
          }
        },
        async return(): Promise<IteratorResult<T>> {
          ended = true;
          queue.length = 0;
          close();

          return { done: true, value: undefined };
        },
      };
    },
  };
}

/* A file's name. */

/** RFC 5987's attr-char: what `filename*` keeps as it is. */
const encodeExtended = (value: string) =>
  encodeURIComponent(value).replaceAll(
    /['()*]/g,
    (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`,
  );

/**
 * A `Content-Disposition` (RFC 6266): a name in plain ASCII for every browser, and the whole name,
 * in UTF-8, as `filename*` when it isn't one. A file's type is its `Blob`'s, or a header too.
 *
 *   responseHeaders.set('content-disposition', contentDisposition('Счёт 42.pdf'));
 *   return response(200, new Blob([pdf], { type: 'application/pdf' }));
 */
export function contentDisposition(filename: string | undefined, inline = false): string {
  const kind = inline ? 'inline' : 'attachment';

  if (filename === undefined) {
    return kind;
  }

  const plain = filename.replaceAll(/[^\x20-\x7e]|["\\%]/g, '_');

  return plain === filename
    ? `${kind}; filename="${plain}"`
    : `${kind}; filename="${plain}"; filename*=UTF-8''${encodeExtended(filename)}`;
}

/* A duty. */

/** What a handler must do before it succeeds; `done()` once it did, `owe()` if it must again. */
export interface Duty {
  readonly name: string;
  done(): void;
  /**
   * Owed again, though done: a check that passed, then another the handler asked for since
   * (a permission checked once its record is loaded).
   */
  owe(): void;
}

/** A duty as the server keeps it: done by hand, or judged by what it says at the end. */
interface Owed {
  readonly name: string;
  done: boolean;
  readonly settled?: () => boolean;
}

/** The duties of each request, as its context made them. */
const duties = new WeakMap<Request, Owed[]>();

/**
 * What a handler must do before it answers a success: ask for access, count its request. The
 * app's own object takes the duty and calls `done()` where the work is done, so reading it isn't
 * doing it, and `owe()` where it is owed again. A success with a duty of its request not done is
 * a 500 and an `error` report: a programming error, never a request that passes unchecked. A
 * refusal owes none.
 *
 *   context: (request, entry) => ({
 *     access: new Access(entry.meta.public ? undefined : duty(request, 'access')),
 *   }),
 *
 *   class Access {
 *     can(permission: string) { this.owed?.done(); … }
 *   }
 *
 * With `settled`, the duty is judged once the handler answered, by what `settled` says then:
 * for a check done deep in the app's code, whose object knows its state at the end (a check
 * still pending, one asked for after another passed). `done()` and `owe()` change nothing of it.
 *
 *   const access = new Access(entry);
 *   duty(request, 'access', () => access.settled);
 */
export function duty(request: Request, name: string, settled?: () => boolean): Duty {
  const state: Owed = { name, done: false, ...(settled && { settled }) };
  const owed = duties.get(request);

  if (owed) {
    owed.push(state);
  } else {
    duties.set(request, [state]);
  }

  return {
    name,
    done() {
      state.done = true;
    },
    owe() {
      state.done = false;
    },
  };
}

/** The names of a request's duties not done. */
export function undone(request: Request): string[] {
  return (duties.get(request) ?? [])
    .filter((one) => !(one.settled ? one.settled() : one.done))
    .map((one) => one.name);
}
