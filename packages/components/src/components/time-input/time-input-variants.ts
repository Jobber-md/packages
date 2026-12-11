/*
 * Its axes, apart from time-input.tsx: that file is a client module, and a server component (the
 * playground's catalog) gets only a reference from it, not the lists.
 */

/** Each axis's values, for the playground's controls. */
export const timeInputVariants = {
  size: ['sm', 'md', 'lg', 'xl'],
} as const;
