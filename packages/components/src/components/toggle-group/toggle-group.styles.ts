import { tv } from '#/utils/tv.js';

/**
 * `segmented`: one control, a quiet track 2px around and between its segments. `separate`:
 * a row of toggle buttons 4px apart, as a toolbar's (bold, italic, underline).
 */
export const toggleGroupStyles = tv({
  base: [
    'inline-flex items-center',
    'data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch',
  ],
  variants: {
    variant: {
      segmented: 'gap-0.5 rounded-md bg-neutral-subtle-hover p-0.5',
      separate: 'gap-1',
    },
  },
  defaultVariants: { variant: 'segmented' },
});
