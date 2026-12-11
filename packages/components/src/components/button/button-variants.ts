/*
 * Button's axes, apart from button.tsx: that file is a client module, and a server component (a
 * page, the playground's catalog) gets only a reference from it, not the lists.
 */
import { tones } from '#/styles/tone.js';

/** Each axis's values, for the playground's controls. */
export const buttonVariants = {
  variant: ['solid', 'soft', 'outline', 'ghost', 'link'],
  tone: tones,
  size: ['sm', 'md', 'lg', 'xl'],
  rounded: ['md', 'full'],
} as const;

/** How it looks: filled, tinted with its tone, inside a border, bare until hovered, or a link. */
export type ButtonVariant = (typeof buttonVariants.variant)[number];

export type ButtonSize = (typeof buttonVariants.size)[number];

export type ButtonRounded = (typeof buttonVariants.rounded)[number];
