import { exchangeOf } from '../server/server.js';
import type { Module } from './app.js';

/* The modules every app may want, each a module like the app's own: CORS, health, a log. */

export interface CorsOptions {
  /**
   * The origins that may call: one, several, `*` for any, or a function. With `credentials`, an
   * origin is answered by name, never `*`.
   */
  readonly origin: string | readonly string[] | ((origin: string) => boolean);
  /** Whether the browser sends cookies with a call. */
  readonly credentials?: boolean;
  /** The methods a preflight allows. Defaults to `GET, POST, PUT, PATCH, DELETE`. */
  readonly methods?: readonly string[];
  /** The headers a preflight allows. Defaults to those the preflight asks for. */
  readonly headers?: readonly string[];
  /** The headers a page may read of an answer. Defaults to `x-request-id`. */
  readonly expose?: readonly string[];
  /** How long, in seconds, a browser may keep a preflight's answer. Defaults to 600. */
  readonly maxAge?: number;
}

/**
 * CORS (https://fetch.spec.whatwg.org/#http-cors-protocol): a preflight answered here, and each
 * answer to an origin that may call marked for it.
 */
export function cors(options: CorsOptions): Module {
  const { origin, credentials = false } = options;
  const methods = (options.methods ?? ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']).join(', ');
  const expose = (options.expose ?? ['x-request-id']).join(', ');
  const any = origin === '*';
  const allows = (given: string) =>
    typeof origin === 'function'
      ? origin(given)
      : typeof origin === 'string'
        ? any || origin === given
        : origin.includes(given);

  /** The CORS headers of an answer to an origin that may call. */
  const mark = (headers: Headers, given: string) => {
    headers.set('access-control-allow-origin', any && !credentials ? '*' : given);

    if (credentials) {
      headers.set('access-control-allow-credentials', 'true');
    }

    // An answer that names its origin differs by origin: a cache keeps one per origin.
    if (!any || credentials) {
      headers.append('vary', 'Origin');
    }
  };

  return {
    name: 'cors',
    async around(request, next) {
      const given = request.headers.get('origin');

      if (given === null || !allows(given)) {
        return next();
      }

      const asked = request.headers.get('access-control-request-method');

      if (request.method === 'OPTIONS' && asked !== null) {
        const headers = new Headers({
          'access-control-allow-methods': methods,
          'access-control-max-age': String(options.maxAge ?? 600),
        });
        const askedHeaders = request.headers.get('access-control-request-headers');
        const allowed = options.headers?.join(', ') ?? askedHeaders;

        if (allowed) {
          headers.set('access-control-allow-headers', allowed);
        }

        mark(headers, given);
        headers.append('vary', 'Access-Control-Request-Method, Access-Control-Request-Headers');

        return new Response(null, { status: 204, headers });
      }

      const response = await next();
      const headers = new Headers(response.headers);

      mark(headers, given);
      headers.set('access-control-expose-headers', expose);

      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers,
      });
    },
  };
}

export interface HealthOptions {
  /** Whether the process answers at all: 200 while it runs. Defaults to `/health`. */
  readonly live?: string;
  /**
   * Whether the app takes requests: 200 once every module started, 503 before and while it
   * stops, so a balancer sends it none. Defaults to `/ready`.
   */
  readonly ready?: string;
}

/** A health answer: JSON that no cache keeps. */
const healthAnswer = (status: number, body: object) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });

/**
 * `/health` and `/ready`, outside the app's prefix and its modules: what a balancer and an
 * orchestrator ask, answered before any module's context.
 */
export function health(options: HealthOptions = {}): Module {
  const live = options.live ?? '/health';
  const ready = options.ready ?? '/ready';

  return {
    name: 'health',
    async around(request, next, app) {
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        return next();
      }

      const { pathname } = new URL(request.url);

      if (pathname === live) {
        return healthAnswer(200, { status: 'live' });
      }

      if (pathname === ready) {
        return app.status === 'running'
          ? healthAnswer(200, { status: 'ready' })
          : healthAnswer(503, { status: app.status });
      }

      return next();
    },
  };
}

/** A request as the log has it, once its answer is made. */
export interface RequestLine {
  readonly id: string;
  readonly method: string;
  /** The path, without the query: a query may carry what a log shouldn't. */
  readonly path: string;
  /** The answer's status; 500 for an error that left the modules after it. */
  readonly status: number;
  /** From the request to the answer's headers, in milliseconds: a stream goes on after. */
  readonly ms: number;
  readonly ip?: string;
}

/**
 * A line for every request, from where it is used: after `cors` and `health`, it logs neither
 * a preflight nor a balancer's question.
 */
export function requestLog(log: (line: RequestLine) => void): Module {
  return {
    name: 'request-log',
    async around(request, next) {
      const began = performance.now();
      const { id, ip } = exchangeOf(request);
      const line = (status: number): RequestLine => ({
        id,
        method: request.method,
        path: new URL(request.url).pathname,
        status,
        ms: Math.round(performance.now() - began),
        ...(ip !== undefined && { ip }),
      });

      try {
        const response = await next();

        log(line(response.status));

        return response;
      } catch (error) {
        log(line(500));

        throw error;
      }
    },
  };
}
