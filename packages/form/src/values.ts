/* What the form's store and a field's check both ask of the values. */

export function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }

  const prototype: unknown = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
}

/** A value that says itself what it is worth, as JSON takes it: a Date, a Temporal day, a URL. */
function hasJson(value: unknown): value is { toJSON: () => unknown } {
  return (
    typeof value === 'object' &&
    value !== null &&
    'toJSON' in value &&
    typeof value.toJSON === 'function'
  );
}

/**
 * The same value: a scalar as it is, a list or a plain object by what it holds, a key left
 * `undefined` as one that isn't there, and a Date by its time. Anything else is the same only as
 * itself: a File doesn't say what is in it, so another one chosen is another value.
 */
export function same(a: unknown, b: unknown): boolean {
  if (a === b || Object.is(a, b)) {
    return true;
  }

  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((item, index) => same(item, b[index]));
  }

  if (isPlainObject(a) && isPlainObject(b)) {
    return Object.keys({ ...a, ...b }).every((key) => same(a[key], b[key]));
  }

  return hasJson(a) && hasJson(b) && same(a.toJSON(), b.toJSON());
}

/** The value at a path, `undefined` where the way there stops. */
export function read(values: unknown, path: string): unknown {
  return path
    .split('.')
    .reduce<unknown>((value, key) => (value as Record<string, unknown> | undefined)?.[key], values);
}
