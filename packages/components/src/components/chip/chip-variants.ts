import type { SlotVariant } from '#/variants/variant-of.js';

/**
 * How a chip looks before it's pressed, by the app's names: `subtle` in the theme is a light layer
 * of the text's colour.
 */
export type ChipVariant = SlotVariant<'chip-group', 'variant'>;

/**
 * How a pressed chip stands out, by the app's names: the brand's colour in the theme, or `neutral`,
 * the inverse surface.
 */
export type ChipTone = SlotVariant<'chip-group', 'tone'>;

/** How tall it is, by the app's names. */
export type ChipSize = SlotVariant<'chip-group', 'size'>;
