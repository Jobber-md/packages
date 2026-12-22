import type { Extended } from '#/styles/extension.js';
/*
 * Button's axes, apart from button.tsx: that file is a client module, and a server component (a
 * page, the playground's catalog) gets only a reference from it, not the lists.
 */
import { tones } from '#/styles/tone.js';
import type { VariantOf } from '#/variants/variant-of.js';

/** The kit theme's values of each axis, for the playground's controls. */
export const buttonVariants = {
  variant: ['solid', 'soft', 'outline', 'ghost', 'link'],
  tone: tones,
  size: ['sm', 'md', 'lg', 'xl'],
  rounded: ['md', 'full'],
} as const;

/** How it looks: filled, tinted with its tone, inside a border, bare until hovered, or a link. */
export type ButtonVariant = VariantOf<'button', 'variant', (typeof buttonVariants.variant)[number]>;

/** 32, 36, 40 or 44 px tall, or a size the app added (`ThemeExtensions`). */
export type ButtonSize = VariantOf<
  'button',
  'size',
  Extended<(typeof buttonVariants.size)[number], 'buttonSize'>
>;

export type ButtonRounded = VariantOf<'button', 'rounded', (typeof buttonVariants.rounded)[number]>;
