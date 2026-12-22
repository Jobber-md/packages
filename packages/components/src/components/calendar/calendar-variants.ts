import type { Extended } from '#/styles/extension.js';
import type { VariantOf } from '#/variants/variant-of.js';

/*
 * Its axes, apart from calendar.tsx: that file is a client module, and a server component (the
 * playground's catalog) gets only a reference from it, not the lists.
 */

/** Each axis's values, for the playground's controls. */
export const calendarVariants = {
  size: ['sm', 'md', 'lg'],
} as const;

/** A day cell's size, which every other size follows: sm 28, md 32 (the default), lg 36 px. */
export type CalendarSize = VariantOf<
  'calendar',
  'size',
  Extended<(typeof calendarVariants.size)[number], 'calendarSize'>
>;
