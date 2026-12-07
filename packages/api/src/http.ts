/*
 * What the client and the stream share: a path's params filled in, a query written, headers
 * joined. The web's URL and Headers alone.
 */

/** The path with its `:name` segments filled in, encoded so `/` or `?` in a value can't change the route. */
export function fillPath(path: string, params: object | undefined): string {
  const values = (params ?? {}) as Record<string, unknown>;

  return path.replaceAll(/:([^/]+)/g, (_match, name: string) => {
    const value = values[name];

    if (value === undefined || value === null || value === '') {
      throw new TypeError(`${path}: the param "${name}" is missing`);
    }

    // A param a schema reads may be any value with a string form of its own (a number, a Date):
    // the contract's types decide what a call gives.
    // oxlint-disable-next-line typescript/no-base-to-string
    return encodeURIComponent(String(value));
  });
}

/**
 * The query as a string, without `?`. A list is its key repeated (`tag=a&tag=b`), a date its ISO
 * string; `undefined`, `null` and `''` aren't sent. An object can't be a value: a query is flat.
 */
export function queryString(query: object | undefined): string {
  const search = new URLSearchParams();

  for (const [name, value] of Object.entries(query ?? {})) {
    for (const item of Array.isArray(value) ? value : [value]) {
      const text = queryValue(name, item);

      if (text !== undefined) {
        search.append(name, text);
      }
    }
  }

  return search.toString();
}

function queryValue(name: string, value: unknown): string | undefined {
  if (value === undefined || value === null || value === '') {
    return undefined;
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (typeof value === 'object') {
    throw new TypeError(`The query's "${name}" is an object: a query is flat`);
  }

  return String(value as string | number | boolean | bigint);
}

/** The headers of a call over the client's own: a call's value wins, `undefined` isn't sent. */
export async function joinHeaders(
  own: (() => HeadersInit | Promise<HeadersInit>) | undefined,
  call: object | undefined,
): Promise<Headers> {
  const headers = new Headers(await own?.());

  for (const [name, value] of Object.entries(call ?? {})) {
    if (value !== undefined && value !== null) {
      headers.set(name, String(value));
    }
  }

  return headers;
}

/** Headers as a plain object with lowercase names, as a schema checks them. */
export function headerObject(headers: Headers): Record<string, string> {
  return Object.fromEntries(headers.entries());
}

export function joinUrl(baseUrl: string, path: string, search: string): string {
  return baseUrl.replace(/\/+$/, '') + path + (search ? `?${search}` : '');
}
