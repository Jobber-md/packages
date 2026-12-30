import type { output } from 'zod/v4/core';

import { readField } from './read-field.js';
import type { ScalarShape, SearchParams, SearchParamsKeys, SearchParamsSchema } from './types.js';

/**
 * The address's values, from a page's `searchParams`: each field as its schema reads it, its
 * default, or `undefined`. A parameter given twice reads as its first value.
 */
export async function readSearchParams<S extends ScalarShape>(
  schema: SearchParamsSchema<S>,
  searchParams: SearchParams | Promise<SearchParams>,
  keys: SearchParamsKeys<S> = {},
): Promise<output<SearchParamsSchema<S>>> {
  const params = await searchParams;

  return readFields(
    schema,
    (name) => {
      const value = params[name];

      return Array.isArray(value) ? value[0] : value;
    },
    keys,
  );
}

/** The same from a `URLSearchParams` (`useSearchParams()`, `new URL(…).searchParams`). */
export function readQuery<S extends ScalarShape>(
  schema: SearchParamsSchema<S>,
  query: URLSearchParams,
  keys: SearchParamsKeys<S> = {},
): output<SearchParamsSchema<S>> {
  return readFields(schema, (name) => query.get(name) ?? undefined, keys);
}

function readFields<S extends ScalarShape>(
  schema: SearchParamsSchema<S>,
  raw: (name: string) => string | undefined,
  keys: SearchParamsKeys<S>,
): output<SearchParamsSchema<S>> {
  const entries = Object.entries(schema._zod.def.shape).map(([key, field]) => [
    key,
    readField(field, raw(keys[key] ?? key)),
  ]);

  return Object.fromEntries(entries) as output<SearchParamsSchema<S>>;
}
