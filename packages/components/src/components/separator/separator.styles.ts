import { tv } from '#/utils/tv.js';

// Orientation is a variant, not a data-[orientation=…] modifier: a modifier
// out-ranks a plain class, so `className="h-4 self-center"` could not
// override it.
export const separatorStyles = tv({
  base: 'shrink-0 border-neutral',
  variants: {
    orientation: {
      horizontal: 'w-full border-t',
      vertical: 'self-stretch border-l',
    },
  },
  defaultVariants: {
    orientation: 'horizontal',
  },
});
