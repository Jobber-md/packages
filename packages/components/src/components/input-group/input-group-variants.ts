/*
 * InputGroup's axes, apart from input-group.tsx: that file is a client module, and a server
 * component (the playground's catalog) gets only a reference from it, not the lists.
 */
import type { VariantOf } from '#/variants/variant-of.js';

/** Each axis's values, for the playground's controls. */
export const inputGroupVariants = {
  surface: ['page', 'brand'],
  size: ['sm', 'md', 'lg'],
} as const;

/** Where the group sits: the page (the default) or the brand's strip. */
export type InputGroupSurface = VariantOf<
  'inputGroup',
  'surface',
  (typeof inputGroupVariants.surface)[number]
>;

/** A control's height, small or the default (`md`), or `lg`: a page's own large search. */
export type InputGroupSize = VariantOf<
  'inputGroup',
  'size',
  (typeof inputGroupVariants.size)[number]
>;
