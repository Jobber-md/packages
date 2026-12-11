/*
 * Button's axes, apart from button.tsx: that file is a client module, and a server component (a
 * page, the playground's catalog) gets only a reference from it, not the lists.
 */
import { tones } from '#/styles/tone.js';

/** The kit's looks; an app adds its own in CSS (utilities/button.css says how). */
export type ButtonVariant = 'solid' | 'soft' | 'outline' | 'ghost' | 'link' | (string & {});

export type ButtonSize = 'sm' | 'md' | 'lg' | 'xl';

export type ButtonRounded = 'md' | 'full';

/** Each axis's values, for the playground's controls. */
export const buttonVariants = {
  variant: ['solid', 'soft', 'outline', 'ghost', 'link'],
  tone: tones,
  size: ['sm', 'md', 'lg', 'xl'],
  rounded: ['md', 'full'],
} as const;
