/*
 * Separator's axes, apart from separator.tsx: that file is a client module, and a server component
 * (a page, the playground's catalog) gets only a reference from it, not the lists.
 */

/** Each axis's values, for the playground's controls. */
export const separatorVariants = {
  orientation: ['horizontal', 'vertical'],
} as const;
