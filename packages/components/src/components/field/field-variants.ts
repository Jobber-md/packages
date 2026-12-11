/*
 * Field's axes, apart from field.tsx: that file is a client module, and a server component (the
 * playground's catalog) gets only a reference from it, not the lists.
 */

/** Each axis's values, for the playground's controls. */
export const fieldVariants = {
  orientation: ['vertical', 'horizontal', 'responsive'],
} as const;

/** Stacked, in a row, or stacked until its FieldGroup is `@md` wide. */
export type FieldOrientation = (typeof fieldVariants.orientation)[number];
