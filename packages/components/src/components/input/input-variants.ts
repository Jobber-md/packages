/*
 * Input's axes, apart from input.tsx: that file is a client module, and a server component (the
 * playground's catalog) gets only a reference from it, not the lists.
 */

/** Each axis's values, for the playground's controls. */
export const inputVariants = {
  size: ['sm', 'md', 'lg', 'xl'],
} as const;
