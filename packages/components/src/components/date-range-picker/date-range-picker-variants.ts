/*
 * Its axes, apart from date-range-picker.tsx: that file is a client module, and a server component (the
 * playground's catalog) gets only a reference from it, not the lists.
 */
import { inputVariants } from '#/components/input/input-variants.js';

/** Each axis's values, for the playground's controls. */
export const dateRangePickerVariants = {
  size: inputVariants.size,
} as const;
