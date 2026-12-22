import type { Extended } from '#/styles/extension.js';
import type { VariantOf } from '#/variants/variant-of.js';

/*
 * Chip's axes, apart from chip.tsx: that file is a client module, and a server component (the
 * playground's catalog) gets only a reference from it, not the lists. They go on ChipGroup.
 */

/** Each axis's values, for the playground's controls. */
export const chipVariants = {
  variant: ['outline', 'subtle'],
  tone: ['primary', 'neutral'],
  size: ['sm', 'md'],
} as const;

/** How a chip looks before it's pressed: white with a border, or a light layer of the text's colour. */
export type ChipVariant = VariantOf<'chip', 'variant', (typeof chipVariants.variant)[number]>;

/** How a pressed chip stands out: the brand's colour, or the inverse surface. */
export type ChipTone = VariantOf<'chip', 'tone', (typeof chipVariants.tone)[number]>;

/** 28 or 32 px tall, or a size the app added (`ThemeExtensions`). */
export type ChipSize = VariantOf<
  'chip',
  'size',
  Extended<(typeof chipVariants.size)[number], 'chipSize'>
>;
