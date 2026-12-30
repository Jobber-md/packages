import type { SlotVariant } from '#/variants/variant-of.js';

/**
 * Where its buttons and dots stand, by the app's names: `overlay` in the theme puts them over the
 * slides.
 */
export type CarouselLayout = SlotVariant<'carousel', 'layout'>;

/**
 * How slides come and go as they scroll, by the app's names: `scale` in the theme shrinks and dims
 * those leaving.
 */
export type CarouselVariant = SlotVariant<'carousel', 'variant'>;
