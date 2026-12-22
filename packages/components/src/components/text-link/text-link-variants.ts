import type { VariantOf } from '#/variants/variant-of.js';

/** Each axis's values, for the playground's controls. */
export const textLinkVariants = {
  underline: ['always', 'hover'],
} as const;

/** Underlined always (the default, in a run of text) or on hover (on its own line). */
export type TextLinkUnderline = VariantOf<
  'textLink',
  'underline',
  (typeof textLinkVariants.underline)[number]
>;
