import type { Extended } from '#/styles/extension.js';
import type { VariantOf } from '#/variants/variant-of.js';

/*
 * Dialog's axes, apart from dialog.tsx: that file is a client module, and a server component (a
 * page, the playground's catalog) gets only a reference from it, not the lists.
 */

/** The kit theme's values of each axis, for the playground's controls. */
export const dialogVariants = {
  size: ['sm', 'md', 'lg', 'xl', '2xl'],
} as const;

/**
 * How wide a dialog may grow: sm 24rem, md 32rem (as without one), lg 42rem, xl 56rem, 2xl 72rem, or a
 * size the app added (`ThemeExtensions`).
 */
export type DialogSize = VariantOf<
  'dialog',
  'size',
  Extended<(typeof dialogVariants.size)[number], 'dialogSize'>
>;
