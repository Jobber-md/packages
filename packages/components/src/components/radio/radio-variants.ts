import type { VariantOf } from '#/variants/variant-of.js';

/*
 * Radio's axes, apart from radio.tsx: that file is a client module, and a server component (the
 * playground's catalog) gets only a reference from it, not the lists.
 */

/** Each axis's values, for the playground's controls. */
export const radioVariants = {
  variant: ['check', 'tile'],
} as const;

/** `check`, a dot beside its label, or `tile`, a square holding its own content (an icon, a swatch). */
export type RadioVariant = VariantOf<'radio', 'variant', (typeof radioVariants.variant)[number]>;
