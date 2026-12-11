/*
 * Its axes, apart from select.tsx: that file is a client module, and a server component (the
 * playground's catalog) gets only a reference from it, not the lists.
 */
import { inputVariants } from '#/components/input/input-variants.js';

/** Each axis's values, for the playground's controls. */
export const selectVariants = {
  size: inputVariants.size,
} as const;
