import type { SlotVariant } from '#/variants/variant-of.js';

/** How it looks, by the app's names. */
export type SkeletonVariant = SlotVariant<'skeleton', 'variant'>;

/** The line's height, by the app's names: those of its type. */
export type TextSkeletonSize = SlotVariant<'text-skeleton', 'size'>;

/** The control's height, by the app's names. */
export type ControlSkeletonSize = SlotVariant<'control-skeleton', 'size'>;
