import type { ServerResponse } from 'node:http';

import { contentOf, isSpent } from './light-response.js';
import { readerSource } from './source.js';
import type { Source } from './source.js';

/* An answer written to `node:http`: its headers, and its body as it comes. */

/** What the listener shares with its server: whether it is stopping, and the streams it may end. */
export interface Shared {
  stopping: boolean;
  readonly streams: Set<() => void>;
}

/**
 * The answer written back: its headers, each cookie apart, and its body: a text at once, anything
 * else as it comes, waiting while the socket is full. A client that leaves cancels the body; a stream of events ends as
 * the server stops.
 */
export async function send(
  response: Response,
  outgoing: ServerResponse,
  shared: Shared,
): Promise<void> {
  if (isSpent(response)) {
    throw new TypeError("The answer's body was read already");
  }

  const headers: Record<string, string | string[]> = {};

  for (const [name, value] of response.headers) {
    if (name !== 'set-cookie') {
      headers[name] = value;
    }
  }

  const cookies = response.headers.getSetCookie();

  if (cookies.length > 0) {
    headers['set-cookie'] = cookies;
  }

  // A server that stops takes no more requests on a connection kept open.
  if (shared.stopping) {
    headers['connection'] = 'close';
  }

  const content = contentOf(response);

  if (typeof content === 'string' || content instanceof Uint8Array) {
    headers['content-length'] = String(Buffer.byteLength(content));
    outgoing.writeHead(response.status, headers);
    outgoing.end(content);

    return;
  }

  if (content instanceof Blob) {
    headers['content-length'] = String(content.size);
  }

  const source =
    content === undefined || content instanceof Blob
      ? response.body && readerSource(response.body)
      : content;

  outgoing.writeHead(response.status, headers);

  if (!source) {
    outgoing.end();

    return;
  }

  const events = response.headers.get('content-type')?.startsWith('text/event-stream') === true;

  if (events) {
    // A page knows its stream is open before the first event comes.
    outgoing.flushHeaders();
  }

  await pour(source, outgoing, events ? shared.streams : undefined);
}

/** A source written to its end, a piece at a time; `streams` holds what ends it as the server stops. */
async function pour(
  source: Source,
  outgoing: ServerResponse,
  streams: Set<() => void> | undefined,
): Promise<void> {
  const { idle } = source;
  let over = false;

  const finish = () => {
    over = true;
    clearInterval(timer);
    outgoing.off('close', leave);
    streams?.delete(end);
  };
  const leave = () => {
    finish();
    source.stop().catch(() => {});
  };
  // A piece may be awaited for long: the answer ends without it.
  const end = () => {
    leave();
    outgoing.end();
  };
  const timer =
    idle &&
    setInterval(() => {
      if (!outgoing.writableNeedDrain) {
        outgoing.write(idle.text);
      }
    }, idle.ms);

  // The client left before the answer was ready: no event is still to come.
  if (outgoing.destroyed) {
    leave();

    return;
  }

  outgoing.once('close', leave);
  streams?.add(end);

  try {
    for (;;) {
      const piece = await source.next();

      if (over) {
        return;
      }

      if (piece === undefined) {
        break;
      }

      if (!outgoing.write(piece)) {
        await drained(outgoing);
      }
    }

    finish();
    outgoing.end();
  } catch {
    // A body that fails halfway can't be answered again: the client sees the connection cut.
    if (!over) {
      leave();
      outgoing.destroy();
    }
  }
}

/** Until the socket takes more, or the client is gone. */
function drained(outgoing: ServerResponse): Promise<void> {
  return new Promise((resolve) => {
    const done = () => {
      outgoing.off('drain', done);
      outgoing.off('close', done);
      resolve();
    };

    outgoing.once('drain', done);
    outgoing.once('close', done);
  });
}

/** An answer of the adapter's own, in plain text; one already begun is cut. */
export function plain(outgoing: ServerResponse, status: number, text: string): void {
  if (outgoing.headersSent) {
    outgoing.destroy();

    return;
  }

  outgoing.writeHead(status, {
    'content-type': 'text/plain; charset=utf-8',
    'content-length': Buffer.byteLength(text),
  });
  outgoing.end(text);
}
