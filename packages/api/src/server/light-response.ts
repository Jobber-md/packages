import { delegate } from './delegate.js';
import { LightRequest } from './light-request.js';

/*
 * An answer made of a text, a JSON body as a rule. The web's own `Response` wraps it in a stream,
 * which `/node` would read back to the text: to a request of its own the answer keeps the text as
 * it is, and the web's own is made only when something asks for more of it.
 */

class LightResponse {
  readonly #headers: Headers;
  #made: Response | undefined;

  readonly content: string;
  readonly status: number;

  constructor(content: string, status: number, headers: Headers) {
    this.content = content;
    this.status = status;
    this.#headers = headers;
  }

  get headers(): Headers {
    return this.#made?.headers ?? this.#headers;
  }

  /** Whether something read its body and gave none back; asking makes no `Response`. */
  get spent(): boolean {
    return this.#made?.bodyUsed === true || this.#made?.body?.locked === true;
  }

  /** The web's own, which every member but these is asked of (`delegate`). */
  get whole(): Response {
    this.#made ??= new Response(this.content, { status: this.status, headers: this.#headers });

    return this.#made;
  }
}

delegate(LightResponse.prototype, Response.prototype);

/**
 * The answer of a text: a light one to a request of `/node`, the platform's own to any other, as
 * a framework that calls `app.fetch` hands it to a `Response` of its own.
 */
export function textResponse(
  request: Request,
  text: string,
  status: number,
  headers: Headers,
): Response {
  return request instanceof LightRequest
    ? (new LightResponse(text, status, headers) as unknown as Response)
    : new Response(text, { status, headers });
}

/** The text an answer was made of, for `/node` to write at once; none for any other answer. */
export function textOf(response: Response): string | undefined {
  return response instanceof LightResponse ? response.content : undefined;
}

/** An answer whose body was read, or is being read, by something before the client. */
export function isSpent(response: Response): boolean {
  return response instanceof LightResponse
    ? response.spent
    : response.bodyUsed || response.body?.locked === true;
}

/** An answer with other headers: one of a text stays one. */
export function withHeaders(response: Response, headers: Headers): Response {
  if (response instanceof LightResponse) {
    return new LightResponse(response.content, response.status, headers) as unknown as Response;
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
