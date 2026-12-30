import type { SlotVariant } from '#/variants/variant-of.js';

/** The room around it, by the app's names. */
export type EmptySize = SlotVariant<'empty', 'size'>;

/** How its parts stand, by the app's names: say, `inline`, in a row. */
export type EmptyLayout = SlotVariant<'empty', 'layout'>;

/** How it looks, by the app's names. */
export type EmptyVariant = SlotVariant<'empty', 'variant'>;
