/*
 * ToggleGroup's axes, apart from toggle-group.tsx: that file is a client module, and a server
 * component (the playground's catalog) gets only a reference from it, not the lists.
 */

import type { VariantOf } from '#/variants/variant-of.js';

/** Each axis's values, for the playground's controls. */
export const toggleGroupVariants = {
  variant: ['segmented', 'separate'],
} as const;

/** `segmented`, one control of segments, or `separate`, a row of toggle buttons. */
export type ToggleGroupVariant = VariantOf<
  'toggleGroup',
  'variant',
  (typeof toggleGroupVariants.variant)[number]
>;
