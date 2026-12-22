import type { VariantOf } from '#/variants/variant-of.js';

/*
 * SegmentedControl's axes, apart from segmented-control.tsx: that file is a client module, and a
 * server component (the playground's catalog) gets only a reference from it, not the lists.
 */

/** Each axis's values, for the playground's controls. */
export const segmentedControlVariants = {
  size: ['sm', 'md', 'lg'],
} as const;

/**
 * The whole control's height: 28, 36 (beside a field or an `md` button) or 40 px.
 */
export type SegmentedControlSize = VariantOf<
  'segmentedControl',
  'size',
  (typeof segmentedControlVariants.size)[number]
>;
