import type { VariantOf } from '#/variants/variant-of.js';

/** Each axis's values, for the playground's controls. */
export const emptyVariants = {
  size: ['section', 'page'],
  layout: ['centered', 'inline'],
  variant: ['plain', 'muted'],
} as const;

export type EmptySize = VariantOf<'empty', 'size', (typeof emptyVariants.size)[number]>;

export type EmptyLayout = VariantOf<'empty', 'layout', (typeof emptyVariants.layout)[number]>;

export type EmptyVariant = VariantOf<'empty', 'variant', (typeof emptyVariants.variant)[number]>;
