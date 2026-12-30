import { safeParse } from 'zod/v4/core';
import type { $ZodType } from 'zod/v4/core';

/**
 * What a field reads as without its parameter. The schema itself says it, so a default counts
 * however it is written: `default`, `prefault`, `catch`, or any of them inside `optional`.
 */
export function absentValue(field: $ZodType): unknown {
  return parse(field, undefined);
}

/**
 * An empty parameter and one the schema refuses read as an absent one. The empty one never
 * reaches the schema: `z.coerce.number()` would make a 0 of it.
 */
export function readField(field: $ZodType, raw: string | undefined): unknown {
  return (raw ? parse(field, raw) : undefined) ?? absentValue(field);
}

/** The schema's value; `undefined` for a refused one and for an empty text (`' '`, trimmed). */
function parse(field: $ZodType, raw: string | undefined): unknown {
  const result = safeParse(field, raw);

  return result.success && result.data !== '' ? result.data : undefined;
}
