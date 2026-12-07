import { tv } from '#/utils/tv.js';

/**
 * Two looks. `segmented` (the default): a view switch, a
 * quiet track with the chosen segment raised on it. `line`: a page's own tabs,
 * labels on a line with a 2px underline in the current-state colour
 * under the chosen one (beside it, on the side of the panel, when they stand in a column);
 * a count after a label stays muted in either state. `size`: md (the default) or sm.
 */
export const tabsStyles = tv({
  slots: {
    root: 'flex flex-col gap-3 data-[orientation=vertical]:flex-row',
    list: [
      'relative z-0 inline-flex w-fit items-center',
      'data-[orientation=vertical]:h-fit data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch',
    ],
    tab: [
      'relative z-1 inline-flex items-center justify-center gap-2 font-medium whitespace-nowrap text-neutral-muted',
      // A tap within 44px on a touch screen : a short label ("All") stays easy to hit.
      'tap-target',
      'transition-colors duration-fast ease-out hover:text-neutral',
      'data-selected:text-neutral',
      'data-disabled:pointer-events-none data-disabled:opacity-disabled',
      "[&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-icon-md",
      'focus-ring',
    ],
    // Placed from ui-sdk's measured box of the selected tab, so it fits either
    // orientation. It slides on screen, hence ease-in-out; its first placement
    // (data-activation-direction="none") does not animate. Reduced motion: it jumps.
    indicator: [
      'absolute -z-1 transition-[translate,width,height] duration-normal ease-in-out motion-reduce:transition-none',
      'data-[activation-direction=none]:transition-none',
    ],
    // How many behind a tab ("Answers 12"): the label's type, quieter, and the same in either state.
    tabCount: 'text-neutral-muted tabular-nums',
    // The line under page tabs, with room at its end for something about the whole page.
    bar: 'flex items-end justify-between gap-4 border-b border-neutral',
    end: 'flex flex-none items-center gap-2 pb-2',
    panel: ['rounded-sm', 'focus-ring'],
  },
  variants: {
    variant: {
      segmented: {
        list: 'gap-0.5 rounded-md bg-neutral-subtle-hover p-0.5',
        tab: 'rounded-sm',
        indicator: [
          'top-0 left-0 h-(--active-tab-height) w-(--active-tab-width) translate-x-(--active-tab-left) translate-y-(--active-tab-top)',
          'rounded-sm bg-surface shadow-raised',
        ],
      },
      // In a row the list sits on its container's border (TabsBar), the indicator on the line;
      // in a column the line runs down the list's side toward the panel, the indicator on it.
      line: {
        list: [
          'gap-6',
          'data-[orientation=vertical]:gap-0 data-[orientation=vertical]:border-e data-[orientation=vertical]:border-neutral',
        ],
        tab: 'data-[orientation=vertical]:justify-start data-[orientation=vertical]:ps-0 data-[orientation=vertical]:pe-4',
        // The indicator paints with its own text colour, the current-state one.
        indicator: [
          'bg-current text-primary',
          'data-[orientation=horizontal]:bottom-0 data-[orientation=horizontal]:left-0 data-[orientation=horizontal]:h-0.5 data-[orientation=horizontal]:w-(--active-tab-width) data-[orientation=horizontal]:translate-x-(--active-tab-left)',
          // On the list's end border, over it; the other side in right-to-left.
          'data-[orientation=vertical]:top-0 data-[orientation=vertical]:left-[calc(100%-1px)] data-[orientation=vertical]:h-(--active-tab-height) data-[orientation=vertical]:w-0.5 data-[orientation=vertical]:translate-y-(--active-tab-top)',
          'rtl:data-[orientation=vertical]:-left-px',
        ],
      },
    },
    size: { sm: {}, md: {} },
  },
  compoundVariants: [
    {
      variant: 'segmented',
      size: 'md',
      class: { tab: 'h-control-md px-control-md text-xs' },
    },
    {
      variant: 'segmented',
      size: 'sm',
      class: { tab: 'h-control-sm px-control-sm text-xs' },
    },
    { variant: 'line', size: 'md', class: { tab: 'h-control-lg text-md' } },
    { variant: 'line', size: 'sm', class: { tab: 'h-control-md text-sm' } },
  ],
  defaultVariants: { variant: 'segmented', size: 'md' },
});
