import { tv } from '#/utils/tv.js';

/**
 * Height and padding per size: the badge and its skeleton read the same values.
 * The label type, as the design's counters in menus and tabs.
 */
const badgeSizes = {
  sm: 'h-5 min-w-5 px-1.5 text-xs font-medium',
  md: 'h-6 min-w-6 px-2 text-xs font-medium',
};

/**
 * Only the size and shape of a badge, for BadgeSkeleton: Badge itself is CSS (badge.css), and this
 * goes when the skeletons move to CSS with Skeleton.
 */
export const badgeSizeStyles = tv({
  base: 'rounded-md',
  variants: { size: badgeSizes },
  defaultVariants: { size: 'sm' },
});
