import type { VariantOf } from '#/variants/variant-of.js';

/** Each axis's values, for the playground's controls. */
export const skeletonVariants = {
  surface: ['page', 'brand'],
  textSize: [
    'xs',
    'sm',
    'base',
    'lg',
    'xl',
    '2xl',
    'text-sm',
    'body',
    'heading-3',
    'heading-2',
    'heading-1',
  ],
  controlSize: ['sm', 'md', 'lg', 'xl'],
} as const;

/** Where it stands: the page (the default) or the brand's strip. */
export type SkeletonSurface = VariantOf<
  'skeleton',
  'surface',
  (typeof skeletonVariants.surface)[number]
>;

/** A line's height and its bar's, as text of that size (skeleton.css). */
export type TextSkeletonSize = VariantOf<
  'skeleton',
  'textSize',
  (typeof skeletonVariants.textSize)[number]
>;

/** A control's height (`--height-control-*`). */
export type ControlSkeletonSize = VariantOf<
  'skeleton',
  'controlSize',
  (typeof skeletonVariants.controlSize)[number]
>;
