import type { SlotVariant } from '#/variants/variant-of.js';

/** The room around it, by the app's names: `page` in the theme fills a page. */
export type EmptySize = SlotVariant<'empty', 'size'>;

/**
 * How its parts stand, by the app's names: one under the other in the theme, or `inline`, in a row.
 */
export type EmptyLayout = SlotVariant<'empty', 'layout'>;

/** How it looks, by the app's names: `muted` in the theme stands on a tint. */
export type EmptyVariant = SlotVariant<'empty', 'variant'>;
