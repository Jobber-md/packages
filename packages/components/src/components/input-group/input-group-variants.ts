/*
 * InputGroup's axes, apart from input-group.tsx: that file is a client module, and a server
 * component (the playground's catalog) gets only a reference from it, not the lists.
 */

/** Each axis's values, for the playground's controls. */
export const inputGroupVariants = {
  surface: ['page', 'brand'],
  size: ['sm', 'md', 'lg'],
} as const;
