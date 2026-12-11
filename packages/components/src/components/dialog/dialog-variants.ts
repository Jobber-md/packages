/*
 * Dialog's axes, apart from dialog.tsx: that file is a client module, and a server component (a
 * page, the playground's catalog) gets only a reference from it, not the lists.
 */

/** Each axis's values, for the playground's controls. */
export const dialogVariants = {
  size: ['sm', 'md', 'lg', 'xl', '2xl'],
} as const;

/** How wide a dialog may grow: sm 24rem, md 32rem (the default), lg 42rem, xl 56rem, 2xl 72rem. */
export type DialogSize = (typeof dialogVariants.size)[number];
