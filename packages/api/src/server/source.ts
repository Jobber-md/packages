import { AsyncLocalStorage } from 'node:async_hooks';

/*
 * A body that comes in pieces: a file read as it is sent, a stream of events. `serve` asks for a
 * piece, writes it to its socket and asks for the next, with no stream of the web's between; for
 * anything else that reads the answer it is a `ReadableStream` (`streamOf`).
 */

export interface Source<T extends string | Uint8Array = string | Uint8Array> {
  /** The next piece, `undefined` after the last; a source that was stopped has none left. */
  next(): Promise<T | undefined>;
  /** Nobody reads it any more: what makes the pieces is let go. */
  stop(): Promise<void>;
  /** What is sent each `ms`, so that a proxy doesn't close a connection that waits. */
  readonly idle?: { readonly text: string; readonly ms: number };
}

/**
 * The pieces of an iterable: a generator's, a file's (`createReadStream`). It runs in the context
 * it was given in, the request's (a module's `around` with an `AsyncLocalStorage`): `serve` asks
 * for the pieces once that has returned.
 */
export function iterableSource<T>(
  iterable: AsyncIterable<T>,
  /** A piece as it is sent; `undefined` for one left out. */
  write: (piece: T) => string | Uint8Array | undefined | Promise<string | undefined>,
  /** Told of an error of the iterable, unless nobody read it any more. */
  failed: (error: unknown) => void,
  idle?: Source['idle'],
): Source {
  const inContext = AsyncLocalStorage.snapshot();
  let pieces: AsyncIterator<T> | undefined;
  // Its reader may leave while a piece is awaited: that piece goes nowhere, nor does its error.
  let stopped = false;

  const read = async (): Promise<string | Uint8Array | undefined> => {
    try {
      while (!stopped) {
        pieces ??= iterable[Symbol.asyncIterator]();

        const { done, value } = await pieces.next();

        if (done || stopped) {
          return undefined;
        }

        const written = await write(value);

        if (written !== undefined && !stopped) {
          return written;
        }
      }
    } catch (error) {
      if (!stopped) {
        failed(error);

        throw error;
      }
    }

    return undefined;
  };

  return {
    ...(idle && { idle }),
    next: () => inContext(read),
    async stop() {
      stopped = true;
      await inContext(() => pieces?.return?.());
    },
  };
}

/** The same source, its first piece read already: an error before any piece is thrown here. */
export async function started(source: Source): Promise<Source> {
  let first: { readonly piece: string | Uint8Array | undefined } | undefined = {
    piece: await source.next(),
  };

  return {
    ...source,
    async next() {
      if (!first) {
        return source.next();
      }

      const { piece } = first;

      first = undefined;

      return piece;
    },
  };
}

const encoder = new TextEncoder();

/** The source as the web's stream. */
export function streamOf(
  source: Source,
  strategy?: QueuingStrategy,
): ReadableStream<Uint8Array<ArrayBuffer>> {
  const { idle } = source;
  let timer: ReturnType<typeof setInterval> | undefined;

  const bytes = (piece: string | Uint8Array) =>
    (typeof piece === 'string' ? encoder.encode(piece) : piece) as Uint8Array<ArrayBuffer>;

  return new ReadableStream(
    {
      start(controller) {
        if (idle) {
          timer = setInterval(() => controller.enqueue(bytes(idle.text)), idle.ms);
        }
      },
      async pull(controller) {
        try {
          const piece = await source.next();

          if (piece !== undefined) {
            controller.enqueue(bytes(piece));

            return;
          }

          clearInterval(timer);
          // Closed already, if its reader left while the piece was awaited.
          controller.close();
        } catch (error) {
          clearInterval(timer);
          controller.error(error);
        }
      },
      async cancel() {
        clearInterval(timer);
        await source.stop();
      },
    },
    strategy,
  );
}

/** The web's stream as a source. */
export function readerSource(stream: ReadableStream<Uint8Array>): Source<Uint8Array> {
  const reader = stream.getReader();

  return {
    async next() {
      return (await reader.read()).value;
    },
    stop: () => reader.cancel(),
  };
}
