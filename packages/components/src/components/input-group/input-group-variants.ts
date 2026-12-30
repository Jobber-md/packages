import type { SlotVariant } from '#/variants/variant-of.js';

/** How it looks, by the app's names: `brand` in the theme stands on the brand's strip. */
export type InputGroupVariant = SlotVariant<'input-group', 'variant'>;

/** Its height, by the app's names. */
export type InputGroupSize = SlotVariant<'input-group', 'size'>;
