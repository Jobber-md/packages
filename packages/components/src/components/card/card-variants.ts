import type { SlotVariant } from '#/variants/variant-of.js';

/** How it looks, by the app's names. */
export type CardVariant = SlotVariant<'card', 'variant'>;

/** Its padding, by the app's names. */
export type CardSize = SlotVariant<'card', 'size'>;

/** How its parts stand, by the app's names: say, `centered`. */
export type CardLayout = SlotVariant<'card', 'layout'>;

/** The title's type, by the app's names. */
export type CardTitleSize = SlotVariant<'card-title', 'size'>;
