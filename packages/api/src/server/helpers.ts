/* What a handler answers with, and what it must do: a stream from a callback, a file, a duty. */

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

/* A file. */

export interface FileOptions {
  /** Its media type. Defaults to a `Blob`'s own, or `application/octet-stream`. */
  readonly type?: string;
  /** The name a browser saves it by, in any language. */
  readonly filename?: string;
  /** Shown in the page rather than saved. */
  readonly inline?: boolean;
}

/** The headers of the files a handler answers, by their body: what the server sends with each. */
const files = new WeakMap<object, Headers>();

/** The headers `file()` gave a body, if it did. */
export const fileHeadersOf = (body: unknown): Headers | undefined =>
  typeof body === 'object' && body !== null ? files.get(body) : undefined;

/** RFC 5987's attr-char: what `filename*` keeps as it is. */
const encodeExtended = (value: string) =>
  encodeURIComponent(value).replaceAll(
    /['()*]/g,
    (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`,
  );

/**
 * A `Content-Disposition` (RFC 6266): a name in plain ASCII for every browser, and the whole name,
 * in UTF-8, as `filename*` when it isn't one.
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

/**
 * A file as an answer of `bytes()`: its type and its name in the answer's headers. A stream
 * stays a stream; anything else becomes a `Blob`.
 *
 *   response(200, file(pdf, { type: 'application/pdf', filename: 'Счёт 42.pdf' }))
 */
export function file<B extends Blob | ReadableStream<Uint8Array> | Uint8Array | string>(
  body: B,
  options: FileOptions = {},
): B extends ReadableStream<Uint8Array> ? ReadableStream<Uint8Array> : Blob {
  const blobType = body instanceof Blob ? body.type : '';
  const type = options.type ?? (blobType || 'application/octet-stream');
  const answer = body instanceof ReadableStream ? body : new Blob([body as BlobPart], { type });
  const headers = new Headers({ 'content-type': type });

  if (options.filename !== undefined || options.inline) {
    headers.set('content-disposition', contentDisposition(options.filename, options.inline));
  }

  files.set(answer, headers);

  return answer as never;
}

/* A duty. */

/** A duty's state: done once its handler used it. */
const duties = new WeakMap<object, { readonly name: string; done: boolean }>();

/**
 * What a handler must use before it answers: the access it must ask, the request it must count.
 * The value works as it is, and is done once the handler reads any of its members. A handler
 * that answers a success with a duty of its context undone is a 500 and an error's report: a
 * programming error, never a request that passes unchecked.
 *
 *   context: (request, entry) => ({ access: entry.meta.public ? open : duty('access', new Access(request)) })
 *
 * The server sees the duties among its context's values, not deeper. A refusal owes none.
 */
export function duty<T extends object>(name: string, value: T): T {
  const state = { name, done: false };
  const proxy = new Proxy(value, {
    get(target, key) {
      state.done = true;

      const member: unknown = Reflect.get(target, key, target);

      // A method runs on the value itself: a class's private fields aren't the proxy's.
      return typeof member === 'function' ? member.bind(target) : member;
    },
  });

  duties.set(proxy, state);

  return proxy;
}

/** The names of the duties among a context's values that weren't done. */
export function undone(ctx: unknown): string[] {
  if (typeof ctx !== 'object' || ctx === null) {
    return [];
  }

  return Object.values(ctx).flatMap((value: unknown) => {
    const state = typeof value === 'object' && value !== null ? duties.get(value) : undefined;

    return state && !state.done ? [state.name] : [];
  });
}
