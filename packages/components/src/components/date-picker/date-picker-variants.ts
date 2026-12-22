/*
 * Its axes, apart from date-picker.tsx: that file is a client module, and a server component (the
 * playground's catalog) gets only a reference from it, not the lists.
 */
import { inputVariants } from '#/components/input/input-variants.js';
import type { Extended } from '#/styles/extension.js';
import type { VariantOf } from '#/variants/variant-of.js';

/** Each axis's values, for the playground's controls. */
export const datePickerVariants = {
  size: inputVariants.size,
} as const;

/**
 * The height of a date picker's box, a DateRangePicker's and a DateTimePicker's too, and of a range's
 * one button: sm, md (as without one), lg or xl, or one the app added (`ThemeExtensions`).
 */
export type DatePickerSize = VariantOf<
  'datePicker',
  'size',
  Extended<(typeof datePickerVariants.size)[number], 'inputSize'>
>;
