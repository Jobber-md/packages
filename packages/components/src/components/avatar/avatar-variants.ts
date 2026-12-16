import type { Extended } from '#/styles/extension.js';

/*
 * Avatar's axes, in a module of their own: the playground's catalog reads the lists without the
 * parts.
 */

/** Each axis's values, for the playground's controls. */
export const avatarVariants = {
  size: ['sm', 'md', 'lg'],
} as const;

/** 32, 36 or 48 px: a row, a header, a profile. */
export type AvatarSize = Extended<(typeof avatarVariants.size)[number], 'avatarSize'>;
