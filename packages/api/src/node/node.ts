import { createServer } from 'node:http';
import type { IncomingMessage, Server, ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';
import { Readable } from 'node:stream';

import { callerOf, trustOf } from './proxy.js';
import type { TrustProxy } from './proxy.js';

/*
 * `node:http` for an app that speaks the web's `Request` and `Response`: each request made one,
 * with its caller behind the proxies the app trusts, and each answer written back as it comes,
 * a stream of events too. `serve` starts the app, listens, and stops both in order.
 */

/** What the adapter serves: an app of `/app`, or anything that answers a `Request`. */
export interface Served {
  /** Answers a request; what the adapter knows of its caller goes with it. */
  fetch(request: Request, connection: { ip?: string; host?: string }): Promise<Response>;
  /** Before the server listens: the app's modules. */
  start?(): Promise<void>;
  /**
   * As it takes no more requests, beside those under way: what winds down with them (a worker
   * that takes no more jobs). The app's modules' `drain`.
   */
  drain?(): Promise<void>;
  /** After it took its last request and drained: the app's modules, in reverse. */
  stop?(): Promise<void>;
}

export interface ListenerOptions {
  /** The proxies whose `X-Forwarded-For`, `-Host` and `-Proto` count: `['private']`. None: the socket's own. */
  readonly trustProxy?: TrustProxy;
}

/** What the listener shares with its server: whether it is stopping, and the streams it may end. */
interface Shared {
  stopping: boolean;
  readonly streams: Set<() => void>;
}

/**
 * A `node:http` listener over an app, for a server of the app's own (HTTPS, a port shared with
 * others): `createServer(requestListener(app, { trustProxy: ['private'] }))`.
 */
export function requestListener(
  app: Served,
  options: ListenerOptions = {},
): (incoming: IncomingMessage, outgoing: ServerResponse) => void {
  return listen(app, options, { stopping: false, streams: new Set() });
}

function listen(
  app: Served,
  options: ListenerOptions,
  shared: Shared,
): (incoming: IncomingMessage, outgoing: ServerResponse) => void {
  const trusts = trustOf(options.trustProxy);

  return (incoming, outgoing) => {
    void answer(app, trusts, shared, incoming, outgoing);
  };
}

async function answer(
  app: Served,
  trusts: (address: string) => boolean,
  shared: Shared,
  incoming: IncomingMessage,
  outgoing: ServerResponse,
): Promise<void> {
  const caller = callerOf(incoming, trusts);
  // A client that leaves aborts its request: a handler that reads `request.signal` stops.
  const left = new AbortController();

  outgoing.once('close', () => {
    if (!outgoing.writableFinished) {
      left.abort();
    }
  });

  let request: Request;

  try {
    request = toRequest(incoming, caller.scheme, caller.authority, left.signal);
  } catch {
    // A request line or host no URL is made of: nothing the app could read.
    plain(outgoing, 400, 'Bad Request');

    return;
  }

  let response: Response;

  try {
    response = await app.fetch(request, {
      ...(caller.ip !== undefined && { ip: caller.ip }),
      ...(caller.host !== undefined && { host: caller.host }),
    });
  } catch {
    // An app of `/app` answers its own errors: this is a bug of the adapter's caller.
    plain(outgoing, 500, 'Internal Server Error');

    return;
  }

  await send(response, outgoing, shared);
}

/** The web's request of a Node one: its URL by the caller's scheme and host, its body as it comes. */
function toRequest(
  incoming: IncomingMessage,
  scheme: string,
  authority: string | undefined,
  signal: AbortSignal,
): Request {
  const url = new URL(incoming.url ?? '/', `${scheme}://${authority ?? 'localhost'}`);
  const headers = new Headers();
  const raw = incoming.rawHeaders;

  for (let index = 0; index < raw.length; index += 2) {
    headers.append(raw[index]!, raw[index + 1]!);
  }

  const method = incoming.method ?? 'GET';
  const bodied = method !== 'GET' && method !== 'HEAD';

  return new Request(url, {
    method,
    headers,
    signal,
    ...(bodied && {
      body: Readable.toWeb(incoming) as ReadableStream<Uint8Array>,
      // A body that streams in is sent half-duplex: the answer may start before it ends.
      duplex: 'half',
    }),
  } as RequestInit);
}

/**
 * The answer written back: its headers, each cookie apart, and its body as it comes, waiting
 * while the socket is full. A client that leaves cancels the body; a stream of events ends as
 * the server stops.
 */
async function send(response: Response, outgoing: ServerResponse, shared: Shared): Promise<void> {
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

  outgoing.writeHead(response.status, headers);

  if (!response.body) {
    outgoing.end();

    return;
  }

  const reader = response.body.getReader();
  const cancel = () => {
    reader.cancel().catch(() => {});
  };
  const events = response.headers.get('content-type')?.startsWith('text/event-stream') === true;

  outgoing.once('close', cancel);

  if (events) {
    shared.streams.add(cancel);
  }

  try {
    for (;;) {
      const { done, value } = await reader.read();

      if (done) {
        break;
      }

      if (!outgoing.write(value)) {
        await drained(outgoing);
      }
    }

    outgoing.end();
  } catch {
    // A body that fails halfway can't be answered again: the client sees the connection cut.
    outgoing.destroy();
  } finally {
    outgoing.off('close', cancel);
    shared.streams.delete(cancel);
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

function plain(outgoing: ServerResponse, status: number, text: string): void {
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

export interface ServeOptions extends ListenerOptions {
  /** The port; 0 takes a free one, read from `port` after. Defaults to 3000. */
  readonly port?: number;
  /** The address it listens on: `127.0.0.1` for this host alone. Defaults to every address. */
  readonly host?: string;
  /**
   * How long a stop waits for the requests under way before it cuts their connections. Defaults
   * to 10 s: an orchestrator's grace (30 s for Kubernetes) covers it and the app's own stop.
   */
  readonly drainMs?: number;
  /**
   * The signals that stop the server, then the app, and end the process by the same signal, as
   * its supervisor expects (143 for `SIGTERM`): a second one ends it at once. `false`: none, the
   * app's own. Defaults to `SIGINT` and `SIGTERM`.
   */
  readonly signals?: readonly NodeJS.Signals[] | false;
}

/** A server that listens, and stops with its app. */
export interface NodeServer {
  readonly server: Server;
  /** The port it listens on: the one given, or the one it took. */
  readonly port: number;
  /**
   * Takes no more requests, ends the streams of events, drains the app while it waits up to
   * `drainMs` for the requests under way, then stops the app. Once: a second call gets the
   * first's promise.
   */
  stop(): Promise<void>;
}

/**
 * Starts the app and listens: a request at a time made the web's, answered by `app.fetch`.
 *
 *   const server = await serve(app, { port: 3000, trustProxy: ['private'] });
 *
 * A port it can't take stops the app and throws.
 */
export async function serve(app: Served, options: ServeOptions = {}): Promise<NodeServer> {
  const { port = 3000, host, drainMs = 10_000, signals = ['SIGINT', 'SIGTERM'] } = options;
  const shared: Shared = { stopping: false, streams: new Set() };
  const server = createServer(listen(app, options, shared));

  await app.start?.();

  try {
    await new Promise<void>((resolve, reject) => {
      server.once('error', reject);
      server.listen(port, host, () => {
        server.off('error', reject);
        resolve();
      });
    });
  } catch (error) {
    await app.stop?.();

    throw error;
  }

  let stopped: Promise<void> | undefined;
  const handlers = new Map<NodeJS.Signals, () => void>();

  const stop = (): Promise<void> => {
    stopped ??= (async () => {
      shared.stopping = true;

      // Without its handler, a second signal ends the process at once, as Node ends it by default.
      for (const [signal, handler] of handlers) {
        process.off(signal, handler);
      }

      // A stream of events never ends by itself: its client reconnects to another server.
      for (const end of shared.streams) {
        end();
      }

      // What winds down with the server does so beside the requests under way, in its own time.
      const wound = Promise.resolve()
        .then(() => app.drain?.())
        .then(
          () => undefined,
          (error: unknown) => ({ error }),
        );

      // An idle connection kept alive would hold the close for its timeout: each is closed as it idles.
      const idle = setInterval(() => server.closeIdleConnections(), 100);
      const late = setTimeout(() => server.closeAllConnections(), drainMs);

      try {
        await new Promise<void>((resolve) => {
          server.close(() => resolve());
          server.closeIdleConnections();
        });
      } finally {
        clearInterval(idle);
        clearTimeout(late);
      }

      const failed = await wound;

      await app.stop?.();

      if (failed) {
        throw failed.error;
      }
    })();

    return stopped;
  };

  for (const signal of signals || []) {
    const handler = () => {
      stop().then(
        // Its handler is off: the signal again ends the process as the signal does.
        () => process.kill(process.pid, signal),
        (error: unknown) => {
          console.error(error);
          process.exit(1);
        },
      );
    };

    handlers.set(signal, handler);
    process.on(signal, handler);
  }

  return { server, port: (server.address() as AddressInfo).port, stop };
}
