import type { VariantOf } from '#/variants/variant-of.js';

/** Each axis's values, for the playground's controls. */
export const linkOverlayVariants = {
  focus: ['card', 'row', 'text'],
} as const;

/** Where keyboard focus shows: around the card, inside the row, or on the link's text. */
export type LinkOverlayFocus = VariantOf<
  'linkOverlay',
  'focus',
  (typeof linkOverlayVariants.focus)[number]
>;
