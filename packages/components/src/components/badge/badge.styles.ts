import { tv } from '#/utils/tv.js';

/**
 * Height and padding per size: the badge and its skeleton read the same values.
 * The label type, as the design's counters in menus and tabs.
 */
const badgeSizes = {
  sm: 'h-5 min-w-5 px-1.5 text-xs font-medium',
  md: 'h-6 min-w-6 px-2 text-xs font-medium',
};

/** Only the size and shape of a badge, e.g. for BadgeSkeleton. */
export const badgeSizeStyles = tv({
  base: 'rounded-md',
  variants: { size: badgeSizes },
  defaultVariants: { size: 'sm' },
});

export const badgeStyles = tv({
  base: [
    'inline-flex w-fit shrink-0 items-center justify-center gap-1 rounded-md whitespace-nowrap tabular-nums',
    '[&_svg]:size-icon-xs [&_svg]:shrink-0',
    // A badge that is a link or a button (`render`): the keyboard's ring, a pointer, and a tap
    // within 44px on a touch screen.
    'focus-ring [&:is(a,button)]:tap-target [&:is(a,button)]:relative [&:is(a,button)]:cursor-pointer',
  ],
  variants: {
    tone: {
      neutral: '',
      primary: '',
      danger: '',
      success: '',
      warning: '',
      info: '',
    },
    appearance: {
      subtle: '',
      solid: '',
    },
    size: badgeSizes,
  },
  compoundVariants: [
    { tone: 'neutral', appearance: 'subtle', class: 'bg-neutral-subtle text-neutral-muted' },
    { tone: 'primary', appearance: 'subtle', class: 'bg-primary-subtle text-primary' },
    { tone: 'danger', appearance: 'subtle', class: 'bg-danger-subtle text-danger' },
    { tone: 'success', appearance: 'subtle', class: 'bg-success-subtle text-success' },
    { tone: 'warning', appearance: 'subtle', class: 'bg-warning-subtle text-warning' },
    { tone: 'info', appearance: 'subtle', class: 'bg-info-subtle text-info' },
    { tone: 'neutral', appearance: 'solid', class: 'bg-neutral text-on-neutral' },
    { tone: 'primary', appearance: 'solid', class: 'bg-primary text-on-primary' },
    { tone: 'danger', appearance: 'solid', class: 'bg-danger text-on-danger' },
    { tone: 'success', appearance: 'solid', class: 'bg-success text-on-success' },
    { tone: 'warning', appearance: 'solid', class: 'bg-warning text-on-warning' },
    { tone: 'info', appearance: 'solid', class: 'bg-info text-on-info' },
  ],
  defaultVariants: {
    tone: 'neutral',
    appearance: 'subtle',
    size: 'sm',
  },
});
