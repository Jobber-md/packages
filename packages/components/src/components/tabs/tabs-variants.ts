import type { SlotVariant } from '#/variants/variant-of.js';

/**
 * How they look, by the app's names: a segmented control in the theme, or a `line` under the chosen
 * one.
 */
export type TabsVariant = SlotVariant<'tabs', 'variant'>;

/** The tabs' height and type, by the app's names. */
export type TabsSize = SlotVariant<'tabs', 'size'>;
