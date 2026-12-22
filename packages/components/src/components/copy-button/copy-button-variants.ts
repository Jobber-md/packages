import { tones } from '#/styles/tone.js';
import type { VariantOf } from '#/variants/variant-of.js';

/*
 * CopyButton's axes, apart from copy-button.tsx: that file is a client module, and a server
 * component (a page, the playground's catalog) gets only a reference from it, not the lists.
 */

/** The kit theme's values of each axis, for the playground's controls. */
export const copyButtonVariants = {
  variant: ['solid', 'soft', 'outline', 'ghost', 'link'],
  tone: tones,
  size: ['sm', 'md', 'lg', 'xl'],
  rounded: ['md', 'full'],
} as const;

/** How it looks: filled, tinted with its tone, inside a border, bare until hovered, or its icon alone. */
export type CopyButtonVariant = VariantOf<
  'copyButton',
  'variant',
  (typeof copyButtonVariants.variant)[number]
>;

/** A square 32, 36, 40 or 44 px tall. */
export type CopyButtonSize = VariantOf<
  'copyButton',
  'size',
  (typeof copyButtonVariants.size)[number]
>;

export type CopyButtonRounded = VariantOf<
  'copyButton',
  'rounded',
  (typeof copyButtonVariants.rounded)[number]
>;
