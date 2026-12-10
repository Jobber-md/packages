/*
 * Chip's axes, apart from chip.tsx: that file is a client module, and a server component (the
 * playground's catalog) gets only a reference from it, not the lists. They go on ChipGroup.
 */

/** How a chip looks before it's pressed: white with a border, or a light layer of the text's colour. */
export type ChipVariant = 'outline' | 'subtle';

/** How a pressed chip stands out: the brand's colour, or the inverse surface. */
export type ChipTone = 'primary' | 'neutral';

export type ChipSize = 'sm' | 'md';

/** Each axis's values, for the playground's controls. */
export const chipVariants = {
  variant: ['outline', 'subtle'],
  tone: ['primary', 'neutral'],
  size: ['sm', 'md'],
} as const;
