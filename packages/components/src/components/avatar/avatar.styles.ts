import { tv } from '#/utils/tv.js';

/**
 * Diameter and type per size: the avatar and its skeleton read the same values.
 * sm and md are the design's two (32 and 36: a row, a header); lg is for a profile.
 */
const avatarSizes = {
  sm: 'size-8 text-xs font-medium',
  md: 'size-9 text-xs font-medium',
  lg: 'size-12 text-md font-medium',
};

/** Only the size and shape of an avatar, e.g. for AvatarSkeleton. */
export const avatarSizeStyles = tv({
  base: 'rounded-full',
  variants: { size: avatarSizes },
  defaultVariants: { size: 'md' },
});

export const avatarStyles = tv({
  slots: {
    // Relative: ui-sdk keeps the image, while it loads, as an absolute 1px box inside.
    root: [
      'relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-neutral-subtle-pressed align-middle text-neutral select-none',
      // An avatar that is a link or a button (a profile, a menu): the keyboard's ring, a pointer.
      'focus-ring [&:is(a,button)]:cursor-pointer',
    ],
    // Fades in once loaded, over the fallback's colour: until then ui-sdk gives it an
    // inline `opacity: 0` (with data-loading-status="loading"), which it drops on load.
    image: 'size-full object-cover transition-opacity duration-normal ease-out',
    fallback: 'flex size-full items-center justify-center',
    // Each over the edge of the one before, a ring of the surface between them.
    group: 'flex items-center -space-x-1.5 *:border-2 *:border-surface',
    // Those not shown, as one more circle: "+3".
    count: 'bg-neutral-subtle text-neutral-muted tabular-nums',
  },
  variants: {
    size: {
      sm: { root: avatarSizes.sm },
      md: { root: avatarSizes.md },
      lg: { root: avatarSizes.lg },
    },
  },
  defaultVariants: { size: 'md' },
});
