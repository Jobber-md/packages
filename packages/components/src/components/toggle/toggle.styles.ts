import { tv } from '#/utils/tv.js';

/**
 * On its own a toggle is a ghost button that stays tinted while pressed. Inside a
 * ToggleGroup it is a segment of the prototype's `.segmented`: the group is the
 * quiet track, the chosen segment the page's surface raised on it.
 */
export const toggleStyles = tv({
  base: [
    'inline-flex items-center justify-center gap-2',
    // A tap within 44px on a touch screen (UX-18).
    'tap-target relative',
    "[&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-icon-md",
    // Colours ease on hover and press; it also shrinks slightly while held (the
    // `pressable` recipe, in the same transition list so neither is dropped).
    'transition-[background-color,color,box-shadow,scale] duration-fast ease-out active:scale-press',
    'data-disabled:pointer-events-none data-disabled:opacity-disabled',
    'focus-ring',
  ],
  variants: {
    look: {
      standalone: [
        'h-control-md min-w-8 rounded-md px-3 text-md font-medium text-neutral-muted',
        'hover:bg-neutral-subtle-hover hover:text-neutral active:bg-neutral-subtle-pressed',
        'data-pressed:bg-primary-subtle data-pressed:text-primary hover:data-pressed:bg-primary-subtle-hover active:data-pressed:bg-primary-subtle-pressed',
      ],
      segment: [
        'h-control-sm flex-auto rounded-sm px-control-sm text-xs font-medium whitespace-nowrap text-neutral-muted',
        'hover:text-neutral',
        'data-pressed:bg-surface data-pressed:text-neutral data-pressed:shadow-raised',
      ],
    },
  },
  defaultVariants: { look: 'standalone' },
});
