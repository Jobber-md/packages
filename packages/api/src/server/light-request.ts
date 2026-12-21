import type { IncomingMessage, ServerResponse } from 'node:http';

import { delegate } from './delegate.js';
import { readerSource, streamOf } from './source.js';
import type { Source } from './source.js';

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
          // A chunk is read as one is asked for, none ahead.
          body: streamOf(incomingSource(this.#incoming), { highWaterMark: 0 }),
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
   * Its body as Node's request gives it, with no stream of the web's between. None for a request
   * whose body something may have taken already: that is read by its stream.
   */
  take(): Source<Uint8Array> | undefined {
    if (this.#made || this.#read || !hasBody(this.method)) {
      return undefined;
    }

    this.#read = true;

    return incomingSource(this.#incoming);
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

/** A request's body in pieces: from Node's own request where it can be, or the web's stream. */
export function bodyOf(request: Request): Source<Uint8Array> | undefined {
  const taken = request instanceof LightRequest ? request.take() : undefined;

  return taken ?? (request.body ? readerSource(request.body) : undefined);
}

/**
 * Node's request as a source of its body, read as `readable` says there is more: its own iterator
 * does the same and costs a small body more. One that is stopped (a body over its limit) leaves
 * the connection alone, which `Readable.toWeb` would end: the answer goes back on it, and the next
 * request comes.
 */
function incomingSource(incoming: IncomingMessage): Source<Uint8Array> {
  let listening = false;
  let over = false;
  let wake: (() => void) | undefined;

  const more = () => wake?.();
  const listen = () => {
    listening = true;

    for (const event of EVENTS) {
      incoming.on(event, more);
    }
  };
  // Left on, `readable` would keep what is left of the body from being read past.
  const finish = () => {
    over = true;

    if (listening) {
      listening = false;

      for (const event of EVENTS) {
        incoming.off(event, more);
      }
    }
  };

  return {
    async next() {
      while (!over) {
        const chunk = incoming.read() as Buffer | null;

        if (chunk) {
          // Plain bytes, as the web's stream gives them: a `Buffer`'s `slice` shares its memory.
          return new Uint8Array(chunk.buffer, chunk.byteOffset, chunk.byteLength);
        }

        // Node has the whole of it, and all of that was read: `end` would say so a tick later.
        if (incoming.complete && incoming.readableLength === 0) {
          finish();
        } else if (incoming.destroyed) {
          finish();

          throw incoming.errored ?? new Error('The client left before its body ended');
        } else {
          if (!listening) {
            listen();
          }

          await new Promise<void>((resolve) => {
            wake = resolve;
          });
        }
      }

      return undefined;
    },
    async stop() {
      finish();
      more();
    },
  };
}

/** What tells that a body has more to read, or has no more. */
const EVENTS = ['readable', 'end', 'error', 'close'] as const;
