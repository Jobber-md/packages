/*
 * Its axes, apart from select.tsx: that file is a client module, and a server component (the
 * playground's catalog) gets only a reference from it, not the lists.
 */
import { inputVariants } from '#/components/input/input-variants.js';
import type { Extended } from '#/styles/extension.js';
import type { VariantOf } from '#/variants/variant-of.js';

/** Each axis's values, for the playground's controls. */
export const selectVariants = {
  size: inputVariants.size,
} as const;

/** The field's height: sm, md (as without one), lg or xl, or one the app added (`ThemeExtensions`). */
export type SelectSize = VariantOf<
  'select',
  'size',
  Extended<(typeof selectVariants.size)[number], 'inputSize'>
>;
