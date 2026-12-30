import type { SlotVariant } from '#/variants/variant-of.js';

/** How it looks, by the app's names: `plain` in the theme has no frame. */
export type CardVariant = SlotVariant<'card', 'variant'>;

/** Its padding, by the app's names. */
export type CardSize = SlotVariant<'card', 'size'>;

/**
 * How its parts stand, by the app's names: `centered` in the theme puts its header and footer in
 * the middle.
 */
export type CardLayout = SlotVariant<'card', 'layout'>;

/** The title's type, by the app's names: `lg` in the theme is a page's own heading. */
export type CardTitleSize = SlotVariant<'card-title', 'size'>;
