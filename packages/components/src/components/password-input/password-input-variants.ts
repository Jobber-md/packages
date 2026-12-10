/*
 * Its axes, apart from password-input.tsx: that file is a client module, and a server component (the
 * playground's catalog) gets only a reference from it, not the lists.
 */

/** Each axis's values, for the playground's controls. */
export const passwordInputVariants = {
  size: ['sm', 'md', 'lg', 'xl'],
} as const;
