import type { IncomingMessage, ServerResponse } from 'node:http';

import { delegate } from './delegate.js';

/*
 * The web's `Request` of a Node one, made as it is asked for. The web's own costs more than the
 * rest of a request's way through the server: its headers copied, a signal that follows another,
 * a stream around its body. Most requests are asked for their address, a header or two and their
 * JSON alone: those are read from Node's request, and the web's own is made for anything else.
 */

/** A request's headers: one read from Node's own list, the web's `Headers` for anything else. */
class LightHeaders {
  readonly #raw: readonly string[];
  #made: Headers | undefined;

  constructor(raw: readonly string[]) {
    this.#raw = raw;
  }

  /** The web's own, which every other member asks (`delegate`). */
  get whole(): Headers {
    if (!this.#made) {
      this.#made = new Headers();

      for (let index = 0; index < this.#raw.length; index += 2) {
        this.#made.append(this.#raw[index]!, this.#raw[index + 1]!);
      }
    }

    return this.#made;
  }

  get(name: string): string | null {
    if (this.#made) {
      return this.#made.get(name);
    }

    const asked = name.toLowerCase();
    let found: string | null = null;

    for (let index = 0; index < this.#raw.length; index += 2) {
      const given = this.#raw[index]!;

      if (given.length === asked.length && given.toLowerCase() === asked) {
        const value = this.#raw[index + 1]!;

        // One sent twice is joined as `Headers` joins it, a cookie by its own sign.
        found = found === null ? value : `${found}${asked === 'cookie' ? '; ' : ', '}${value}`;
      }
    }

    return found;
  }

  has(name: string): boolean {
    return this.get(name) !== null;
  }
}

export class LightRequest {
  readonly #incoming: IncomingMessage;
  readonly #outgoing: ServerResponse;
  readonly #headers: LightHeaders;
  #signal: AbortSignal | undefined;
  #made: Request | undefined;
  #read = false;

  readonly url: string;
  readonly method: string;

  constructor(incoming: IncomingMessage, outgoing: ServerResponse, url: string) {
    this.#incoming = incoming;
    this.#outgoing = outgoing;
    this.#headers = new LightHeaders(incoming.rawHeaders);
    this.url = url;
    this.method = incoming.method ?? 'GET';
  }

  get headers(): Headers {
    return this.#made?.headers ?? (this.#headers as unknown as Headers);
  }

  /** A client that leaves aborts its request: a handler that reads `request.signal` stops. */
  get signal(): AbortSignal {
    if (!this.#signal) {
      const left = new AbortController();
      const outgoing = this.#outgoing;
      const leave = () => {
        if (!outgoing.writableFinished) {
          left.abort();
        }
      };

      if (outgoing.closed) {
        leave();
      } else {
        outgoing.once('close', leave);
      }

      this.#signal = left.signal;
    }

    return this.#signal;
  }

  /** The web's own, which every other member asks (`delegate`). */
  get whole(): Request {
    if (!this.#made) {
      const bodied = hasBody(this.method);

      this.#made = new Request(this.url, {
        method: this.method,
        headers: this.#headers.whole,
        signal: this.signal,
        ...(bodied && {
          body: bodyOf(this.#incoming),
          // A body that streams in is sent half-duplex: the answer may start before it ends.
          duplex: 'half',
        }),
      } as RequestInit);

      // A body the server read is used, as the web's own would say.
      if (this.#read) {
        void this.#made.body?.cancel();
      }
    }

    return this.#made;
  }

  /**
   * Reads its body's bytes with no stream between: `undefined` once they pass the limit. None for
   * a request whose body something may have taken already: that is read by its stream.
   */
  get direct(): ((limit: number) => Promise<Uint8Array<ArrayBuffer> | undefined>) | undefined {
    if (this.#made || this.#read || !hasBody(this.method)) {
      return undefined;
    }

    return (limit) => {
      this.#read = true;

      return bytesOf(this.#incoming, limit);
    };
  }
}

delegate(LightHeaders.prototype, Headers.prototype);
delegate(LightRequest.prototype, Request.prototype);

function hasBody(method: string): boolean {
  return method !== 'GET' && method !== 'HEAD';
}

/**
 * The web's request of a Node one, by the caller's scheme and host. What the web's own refuses to
 * be made of (no URL, one with a password in it, `TRACE`) throws here, before the app.
 */
export function requestOf(
  incoming: IncomingMessage,
  outgoing: ServerResponse,
  scheme: string,
  authority: string | undefined,
): Request {
  const url = new URL(targetOf(incoming.url ?? '/'), `${scheme}://${authority ?? 'localhost'}`);

  if (url.username !== '' || url.password !== '' || incoming.method === 'TRACE') {
    throw new TypeError('No request of the web');
  }

  return new LightRequest(incoming, outgoing, url.href) as unknown as Request;
}

/**
 * The path and query a request line asks for, to be read beside the caller's host. A path may
 * begin with two slashes (`//example.com/a`), which a URL reads as another host: `/.` before it
 * keeps it a path. A line that names a host of its own (`GET http://example.com/a`) gives its path
 * alone: the host is the one `Host` or a trusted proxy says, as everywhere else.
 */
function targetOf(line: string): string {
  if (line.startsWith('/')) {
    return `/.${line}`;
  }

  if (line === '*') {
    return '/*';
  }

  const { pathname, search, username, password } = new URL(line);

  if (username !== '' || password !== '') {
    throw new TypeError('No request of the web');
  }

  return `/.${pathname}${search}`;
}

/** A body's bytes, `undefined` once they pass the limit: the rest of it is left to come. */
function bytesOf(
  incoming: IncomingMessage,
  limit: number,
): Promise<Uint8Array<ArrayBuffer> | undefined> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer<ArrayBuffer>[] = [];
    let size = 0;

    const settle = () => {
      incoming.off('data', take);
      incoming.off('end', end);
      incoming.off('error', fail);
      incoming.off('close', fail);
    };
    const take = (chunk: Buffer<ArrayBuffer>) => {
      size += chunk.byteLength;

      if (size > limit) {
        settle();
        resolve(undefined);
      } else {
        chunks.push(chunk);
      }
    };
    const end = () => {
      settle();
      resolve(chunks.length === 1 ? chunks[0]! : Buffer.concat(chunks, size));
    };
    const fail = (error?: Error) => {
      settle();
      reject(error ?? new Error('The client left before its body ended'));
    };

    // The client left before anyone read: no event is still to come.
    if (incoming.destroyed) {
      fail(incoming.errored ?? undefined);

      return;
    }

    incoming.on('data', take);
    incoming.on('end', end);
    incoming.on('error', fail);
    incoming.on('close', fail);
  });
}

/**
 * A request's body as it comes, a chunk read as one is asked for. A reader that stops (a body over
 * its limit) leaves the connection alone, which `Readable.toWeb` would end: the answer goes back
 * on it, and the next request comes.
 */
function bodyOf(incoming: IncomingMessage): ReadableStream<Uint8Array<ArrayBuffer>> {
  const chunks = incoming.iterator({ destroyOnReturn: false }) as AsyncIterableIterator<
    Buffer<ArrayBuffer>
  >;

  return new ReadableStream(
    {
      async pull(controller) {
        const { done, value } = await chunks.next();

        if (done) {
          controller.close();
        } else {
          controller.enqueue(new Uint8Array(value.buffer, value.byteOffset, value.byteLength));
        }
      },
      cancel() {
        // Not waited for: a read under way would hold it until the client sends more.
        chunks.return?.().catch(() => {});
      },
    },
    { highWaterMark: 0 },
  );
}
