import type { SlotVariant } from '#/variants/variant-of.js';

/** Where its buttons and dots stand, by the app's names: say, an `overlay` over the slides. */
export type CarouselLayout = SlotVariant<'carousel', 'layout'>;

/** How slides come and go as they scroll, by the app's names. */
export type CarouselVariant = SlotVariant<'carousel', 'variant'>;
