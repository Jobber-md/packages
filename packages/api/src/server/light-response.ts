import { delegate } from './delegate.js';
import { LightRequest } from './light-request.js';
import { streamOf } from './source.js';
import type { Source } from './source.js';

/*
 * An answer that keeps what it was made of: a text (a JSON body as a rule), bytes, a source of
 * pieces. The web's own `Response` wraps each in a stream, which `/node` would read back: to a
 * request of its own the answer stays as it is, and the web's own is made only when something
 * asks for more of it.
 */

/** What an answer is made of. */
export type Content = string | Uint8Array | Blob | Source;

const isSource = (content: Content): content is Source =>
  typeof content === 'object' && 'next' in content;

class LightResponse {
  readonly #headers: Headers;
  readonly #content: Content;
  #made: Response | undefined;

  readonly status: number;

  constructor(content: Content, status: number, headers: Headers) {
    this.#content = content;
    this.status = status;
    this.#headers = headers;
  }

  get headers(): Headers {
    return this.#made?.headers ?? this.#headers;
  }

  /** What it was made of: none for a source once the web's stream reads it, as it is read once. */
  get content(): Content | undefined {
    return this.#made && isSource(this.#content) ? undefined : this.#content;
  }

  /** Whether something read its body and gave none back; asking makes no `Response`. */
  get spent(): boolean {
    return this.#made?.bodyUsed === true || this.#made?.body?.locked === true;
  }

  /** The web's own, which every member but these is asked of (`delegate`). */
  get whole(): Response {
    this.#made ??= webResponse(this.#content, this.status, this.#headers);

    return this.#made;
  }
}

delegate(LightResponse.prototype, Response.prototype);

function webResponse(content: Content, status: number, headers: Headers): Response {
  return new Response(isSource(content) ? streamOf(content) : (content as BodyInit), {
    status,
    headers,
  });
}

/**
 * The answer of a content: a light one to a request of `/node`, the platform's own to any other,
 * as a framework that calls `app.fetch` hands it to a `Response` of its own.
 */
export function responseOf(
  request: Request,
  content: Content,
  status: number,
  headers: Headers,
): Response {
  return request instanceof LightRequest
    ? (new LightResponse(content, status, headers) as unknown as Response)
    : webResponse(content, status, headers);
}

/** What an answer was made of, for `/node` to write; none for one that has only its stream. */
export function contentOf(response: Response): Content | undefined {
  return response instanceof LightResponse ? response.content : undefined;
}

/** An answer whose body was read, or is being read, by something before the client. */
export function isSpent(response: Response): boolean {
  return response instanceof LightResponse
    ? response.spent
    : response.bodyUsed || response.body?.locked === true;
}

/** An answer with other headers: one that keeps its content keeps it still. */
export function withHeaders(response: Response, headers: Headers): Response {
  const content = contentOf(response);

  if (content !== undefined) {
    return new LightResponse(content, response.status, headers) as unknown as Response;
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
