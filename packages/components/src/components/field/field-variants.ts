/*
 * Field's axes, apart from field.tsx: that file is a client module, and a server component (the
 * playground's catalog) gets only a reference from it, not the lists.
 */
import type { VariantOf } from '#/variants/variant-of.js';

/** Each axis's values, for the playground's controls. */
export const fieldVariants = {
  orientation: ['vertical', 'horizontal', 'responsive'],
} as const;

/** Stacked, in a row, or stacked until its FieldGroup is `@md` wide. */
export type FieldOrientation = VariantOf<
  'field',
  'orientation',
  (typeof fieldVariants.orientation)[number]
>;
