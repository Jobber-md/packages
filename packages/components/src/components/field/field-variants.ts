import type { SlotVariant } from '#/variants/variant-of.js';

/**
 * Where the control stands, by the app's names: under its label in the theme, `horizontal`, beside
 * it, or `responsive`, beside it where there is room.
 */
export type FieldLayout = SlotVariant<'field', 'layout'>;
