import type { $ZodType } from 'zod/v4/core';

import { absentValue } from './read-field.js';
import type {
  ScalarShape,
  SearchParamsKeys,
  SearchParamsSchema,
  SearchParamsValues,
} from './types.js';

/**
 * The address for these values, as a link's `query`: names as `keys` says, and nothing that an
 * address without the parameter reads as anyway (a default, an empty text).
 */
export function searchParamsQuery<S extends ScalarShape>(
  schema: SearchParamsSchema<S>,
  values: SearchParamsValues<S>,
  keys: SearchParamsKeys<S> = {},
): Record<string, string> {
  const entries = Object.entries(schema._zod.def.shape).flatMap(([key, field]) => {
    const text = writeField(field, values[key]);

    return text === undefined ? [] : [[keys[key] ?? key, text]];
  });

  return Object.fromEntries(entries) as Record<string, string>;
}

/**
 * `query` with these fields changed and the rest of it kept: a field absent from `changes` stays
 * as it is; `null`, `undefined`, its default or an empty text takes it out. `query` itself isn't
 * changed.
 */
export function changeQuery<S extends ScalarShape>(
  schema: SearchParamsSchema<S>,
  query: URLSearchParams,
  changes: SearchParamsValues<S>,
  keys: SearchParamsKeys<S> = {},
): URLSearchParams {
  const next = new URLSearchParams(query);

  for (const [key, field] of Object.entries(schema._zod.def.shape)) {
    if (!Object.hasOwn(changes, key)) {
      continue;
    }

    const name = keys[key] ?? key;
    const text = writeField(field, changes[key]);

    if (text === undefined) {
      next.delete(name);
    } else {
      next.set(name, text);
    }
  }

  return next;
}

/** The parameter's text, or `undefined` when the address goes without it. */
function writeField(
  field: $ZodType,
  value: string | number | boolean | null | undefined,
): string | undefined {
  return value === undefined || value === null || value === '' || value === absentValue(field)
    ? undefined
    : String(value);
}
