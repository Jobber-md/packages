import { baseButtonStyles } from '#/components/button/button.styles.js';
import { tv } from '#/utils/tv.js';

// IconButton is CSS now: these stay until the last part with its classes moves (button.styles.ts).

/** A square per size, as tall as a text button of that size: the same tokens (`--size-control-*`). */
const iconButtonSizes = {
  sm: 'size-control-sm',
  md: 'size-control-md',
  lg: 'size-control-lg',
  xl: 'size-control-xl',
};

/** The corners: a text button's by default, `full` for a round one. */
const iconButtonCorners = {
  md: 'rounded-md',
  full: 'rounded-full',
};

/** Only the size and shape of an icon button, e.g. for IconButtonSkeleton. */
export const iconButtonSizeStyles = tv({
  variants: {
    size: iconButtonSizes,
    rounded: iconButtonCorners,
  },
  defaultVariants: {
    size: 'md',
    rounded: 'md',
  },
});

/**
 * An icon button's classes, also for a link or a trigger with its own label: a text
 * button's variant and tone, any with any, but ghost and neutral by default.
 */
export const iconButtonStyles = tv({
  // `relative` (from the base, for the tap target): a StatusIndicator with
  // `placement="corner"` sits in its corner.
  extend: baseButtonStyles,
  variants: {
    size: iconButtonSizes,
    rounded: iconButtonCorners,
  },
  defaultVariants: {
    variant: 'ghost',
    tone: 'neutral',
    size: 'md',
    rounded: 'md',
  },
});
