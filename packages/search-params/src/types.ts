import type { $strip, $ZodObject, $ZodType, output } from 'zod/v4/core';

type Scalar = string | number | boolean;

/** Fields an address has a shape for: a string, an enum, a number, a boolean. */
export type ScalarShape = { readonly [key: string]: $ZodType<Scalar | undefined> };

/**
 * The object schema of a page's address, from `zod` or `zod/mini`. `$strip` is what both make by
 * default: without it the values would take any name, and a mistyped field wouldn't be an error.
 */
export type SearchParamsSchema<S extends ScalarShape> = $ZodObject<S, $strip>;

/** A page's `searchParams`, as Next.js gives them. */
export type SearchParams = Record<string, string | string[] | undefined>;

/** Shorter names in the address than in the schema (`{ search: 'q' }`). */
export type SearchParamsKeys<S extends ScalarShape> = { readonly [K in keyof S]?: string };

/** What a link sets: any of the fields; `null` or `undefined` leaves one out. */
export type SearchParamsValues<S extends ScalarShape> = {
  readonly [K in keyof S]?: output<S[K]> | null | undefined;
};
