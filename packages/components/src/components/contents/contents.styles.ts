import { tv } from '#/utils/tv.js';

/**
 * A page's contents: a column of links along a rail, the heading being read in the primary's
 * colour (`aria-current="location"`), an h3 indented under its h2. On a touch screen the
 * links grow to about 40 px and close up instead of taking a 44 px `tap-target`: in a
 * column 8 px apart its square would lie over the next link, as a checkbox's in a stack.
 */
export const contentsStyles = tv({
  slots: {
    root: 'flex flex-col gap-2 pointer-coarse:gap-0',
    title: 'pb-1 text-xs font-medium text-neutral-muted',
    link: [
      'rounded-e-sm border-s-2 border-neutral py-0.5 ps-3 text-sm text-neutral-muted pointer-coarse:py-2.5',
      'transition-[border-color,color] duration-fast ease-out hover:text-neutral',
      'aria-[current=location]:border-primary aria-[current=location]:text-primary',
      'focus-ring focus-visible:outline-offset-0',
    ],
  },
  variants: {
    level: {
      2: {},
      3: { link: 'ps-6' },
    },
  },
  defaultVariants: { level: 2 },
});
