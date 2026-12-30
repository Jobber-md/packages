import type { SlotVariant } from '#/variants/variant-of.js';

/**
 * Where a label stands, by the app's names: over its value in the theme, or `horizontal`, beside
 * it.
 */
export type DataListLayout = SlotVariant<'data-list', 'layout'>;

/** The type and the room between the rows, by the app's names. */
export type DataListSize = SlotVariant<'data-list', 'size'>;
