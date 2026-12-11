/*
 * Its axes, apart from select.tsx: that file is a client module, and a server component (the
 * playground's catalog) gets only a reference from it, not the lists.
 */

/** Each axis's values, for the playground's controls. */
export const selectVariants = {
  size: ['sm', 'md', 'lg', 'xl'],
} as const;
