/** What a part of the server knows of a request, for as long as the request is there. */
export interface PerRequest<T> {
  get(request: Request): T | undefined;
  set(request: Request, value: T): void;
}

/**
 * Something the server knows of each request, kept on the request itself under a key no one else
 * has. A `WeakMap` would say the same, but the garbage collector clears its entries only with the
 * old generation: under load each request, answered long ago, stayed in memory until then.
 */
export function perRequest<T>(name: string): PerRequest<T> {
  const key = Symbol(name);

  return {
    get: (request) => (request as { [key]?: T })[key],
    set(request, value) {
      (request as { [key]?: T })[key] = value;
    },
  };
}
