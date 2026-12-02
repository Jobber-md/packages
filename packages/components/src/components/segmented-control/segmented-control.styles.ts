import { tv } from '#/utils/tv.js';

/**
 * The prototype's `.segmented`, as ToggleGroup draws it: a quiet track, 2px
 * around and between its items, the checked one on the page's surface raised on it. Here
 * that surface is the indicator, which slides from item to item.
 *
 * The size is the whole control's height: 28, 36 or 40 px (items of 24, 32 and 36 in the
 * 2px track), so `md` stands level with a field or an `md` button beside it and `lg` with an
 * `lg` button. A label too long for the row wraps inside its item rather than pushing the
 * control off the screen; every item then takes the height of the tallest.
 */
export const segmentedControlStyles = tv({
  slots: {
    root: [
      'group/segmented-control relative z-0 inline-flex w-fit max-w-full items-stretch gap-0.5 rounded-md bg-neutral-subtle-hover p-0.5',
      'data-[orientation=vertical]:flex-col',
      // ui-sdk measures the indicator in the browser and sets its box as inline variables.
      // Until then (the server's HTML, before hydration), or with no indicator at all, the
      // checked item draws the surface itself.
      "[&:not(:has(>[style*='--segmented-control-indicator-width']))>[data-checked]]:bg-surface",
      "[&:not(:has(>[style*='--segmented-control-indicator-width']))>[data-checked]]:shadow-raised",
    ],
    item: [
      'relative z-1 inline-flex flex-auto items-center justify-center rounded-sm text-center font-medium text-neutral-muted select-none',
      // A tap within 44px on a touch screen (UX-18).
      'tap-target',
      'group-data-[orientation=vertical]/segmented-control:justify-start group-data-[orientation=vertical]/segmented-control:text-start',
      'transition-colors duration-fast ease-out hover:text-neutral data-checked:text-neutral',
      'data-disabled:pointer-events-none data-disabled:opacity-disabled',
      '[&_svg]:shrink-0',
      'focus-ring',
    ],
    // Placed from ui-sdk's measured box of the checked item, so it fits either orientation
    // and either direction. It slides on screen, hence ease-in-out; reduced motion: it jumps.
    // Hidden until measured, and its first placement (data-activation-direction="none")
    // doesn't animate, so it shows in place instead of sliding in from the corner.
    indicator: [
      'absolute top-0 left-0 -z-1 h-(--segmented-control-indicator-height) w-(--segmented-control-indicator-width) translate-x-(--segmented-control-indicator-left) translate-y-(--segmented-control-indicator-top) rounded-sm bg-surface shadow-raised',
      'transition-[translate,width,height] duration-normal ease-in-out motion-reduce:transition-none',
      'data-[activation-direction=none]:transition-none',
      "[&:not([style*='--segmented-control-indicator-width'])]:hidden",
      // A disabled item fades itself; a disabled control fades its surface as well.
      'group-data-disabled/segmented-control:opacity-disabled',
    ],
  },
  variants: {
    size: {
      sm: {
        item: "min-h-6 gap-1.5 px-2 py-1 text-xs [&_svg:not([class*='size-'])]:size-icon-sm",
      },
      md: {
        item: "min-h-control-sm gap-2 px-control-sm py-1 text-xs [&_svg:not([class*='size-'])]:size-icon-md",
      },
      lg: {
        item: "min-h-control-md gap-2 px-control-md py-1 text-sm [&_svg:not([class*='size-'])]:size-icon-md",
      },
    },
  },
  defaultVariants: { size: 'md' },
});
