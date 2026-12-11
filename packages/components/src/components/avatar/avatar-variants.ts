/*
 * Avatar's axes, apart from avatar.tsx: that file is a client module, and a server component (a
 * page, the playground's catalog) gets only a reference from it, not the lists.
 */

/** Each axis's values, for the playground's controls. */
export const avatarVariants = {
  size: ['sm', 'md', 'lg'],
} as const;

/** 32, 36 or 48 px: a row, a header, a profile. */
export type AvatarSize = (typeof avatarVariants.size)[number];
