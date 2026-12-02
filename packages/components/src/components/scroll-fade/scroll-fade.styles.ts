import { tv } from '#/utils/tv.js';

/**
 * A box that scrolls along one axis, its edges fading where there is more (the
 * `scroll-fade-x`/`-y` utility, styles/utilities/scroll-fade.css). `min-w-0`: in a flex
 * row (a bar of tabs with something at its end) it shrinks and scrolls instead of
 * pushing the row wider. The scrollbar stays thin, a fade already says there is more.
 */
export const scrollFadeStyles = tv({
  base: 'min-w-0 scrollbar-thin',
  variants: {
    orientation: {
      horizontal: 'scroll-fade-x overflow-x-auto overscroll-x-contain',
      vertical: 'min-h-0 scroll-fade-y overflow-y-auto overscroll-y-contain',
    },
  },
  defaultVariants: { orientation: 'horizontal' },
});
