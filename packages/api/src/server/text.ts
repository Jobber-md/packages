/*
 * An answer made of a text, a JSON body as a rule. The web's own `Response` wraps it in a stream,
 * which an adapter that writes to a socket reads back to the text: one that says it takes the text
 * as it is gets it so, and the web's own is made only when something asks for more of it.
 */

/**
 * Where an adapter's request says it takes a text (`true`), and an answer keeps its own. `/node`
 * knows the server by this key alone. On any other platform an answer is the web's `Response`.
 */
const TEXT = Symbol.for('@jobber-space/api/text');

class LightResponse {
  readonly #headers: Headers;
  #made: Response | undefined;

  readonly [TEXT]: string;
  readonly status: number;

  constructor(text: string, status: number, headers: Headers) {
    this[TEXT] = text;
    this.status = status;
    this.#headers = headers;
  }

  get headers(): Headers {
    return this.#made?.headers ?? this.#headers;
  }

  /** The web's own, which every member but these is asked of. */
  get whole(): Response {
    this.#made ??= new Response(this[TEXT], { status: this.status, headers: this.#headers });

    return this.#made;
  }
}

for (const [key, member] of Object.entries(Object.getOwnPropertyDescriptors(Response.prototype))) {
  if (Object.hasOwn(LightResponse.prototype, key) || key === 'status') {
    continue;
  }

  Object.defineProperty(LightResponse.prototype, key, {
    configurable: true,
    get(this: LightResponse) {
      const value = Reflect.get(this.whole, key) as unknown;

      return member.get || typeof value !== 'function' ? value : value.bind(this.whole);
    },
  });
}

Object.setPrototypeOf(LightResponse.prototype, Response.prototype);

/** The answer of a text, as light as the request's adapter takes it. */
export function textResponse(
  request: Request,
  text: string,
  status: number,
  headers: Headers,
): Response {
  return (request as { [TEXT]?: unknown })[TEXT] === true
    ? (new LightResponse(text, status, headers) as unknown as Response)
    : new Response(text, { status, headers });
}

/** An answer with other headers: one of a text stays one. */
export function withHeaders(response: Response, headers: Headers): Response {
  if (response instanceof LightResponse) {
    return new LightResponse(response[TEXT], response.status, headers) as unknown as Response;
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
