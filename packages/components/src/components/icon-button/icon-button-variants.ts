/*
 * IconButton's axes, apart from icon-button.tsx: that file is a client module, and a server
 * component (a page, the playground's catalog) gets only a reference from it, not the lists.
 */
import { tones } from '#/styles/tone.js';

/** A text button's looks but `link`; an app adds its own in CSS (utilities/button.css says how). */
export type IconButtonVariant = 'solid' | 'soft' | 'outline' | 'ghost' | (string & {});

/** Each axis's values, for the playground's controls. */
export const iconButtonVariants = {
  variant: ['solid', 'soft', 'outline', 'ghost'],
  tone: tones,
  size: ['sm', 'md', 'lg', 'xl'],
  rounded: ['md', 'full'],
} as const;
