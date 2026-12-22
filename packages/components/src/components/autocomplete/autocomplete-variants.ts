/*
 * Its axes, apart from autocomplete.tsx: that file is a client module, and a server component (the
 * playground's catalog) gets only a reference from it, not the lists.
 */
import { inputVariants } from '#/components/input/input-variants.js';
import type { VariantOf } from '#/variants/variant-of.js';

/** Each axis's values, for the playground's controls. */
export const autocompleteVariants = {
  size: inputVariants.size,
} as const;

/** The field's height: sm, md (as without one), lg or xl. */
export type AutocompleteSize = VariantOf<
  'autocomplete',
  'size',
  (typeof autocompleteVariants.size)[number]
>;
