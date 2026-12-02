import { tv } from '#/utils/tv.js';

/**
 * Two looks. `segmented` (the default): the prototype's view switch (`.asg-views`), a
 * quiet track with the chosen segment raised on it. `line`: the page's own tabs
 * (`page-tabs.tsx`), labels on a line with a 2px underline in the current-state colour
 * under the chosen one; a count after a label stays muted in either state.
 */
export const tabsStyles = tv({
  slots: {
    root: 'flex flex-col gap-3 data-[orientation=vertical]:flex-row',
    list: [
      'relative z-0 inline-flex w-fit items-center gap-0.5 rounded-md bg-neutral-subtle-hover p-0.5',
      'data-[orientation=vertical]:h-fit data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch',
    ],
    tab: [
      'relative z-1 inline-flex h-control-md items-center justify-center gap-2 rounded-sm px-control-md text-xs font-medium whitespace-nowrap text-neutral-muted',
      // A tap within 44px on a touch screen (UX-18): a short label ("Все") stays easy to hit.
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
      'absolute top-0 left-0 -z-1 h-(--active-tab-height) w-(--active-tab-width) translate-x-(--active-tab-left) translate-y-(--active-tab-top) rounded-sm bg-surface shadow-raised transition-[translate,width,height] duration-normal ease-in-out motion-reduce:transition-none',
      'data-[activation-direction=none]:transition-none',
    ],
    // How many behind a tab ("Ответы 12"): the label's type, quieter, and the same in either state.
    tabCount: 'text-neutral-muted tabular-nums',
    // The line under page tabs, with room at its end for something about the whole page.
    bar: 'flex items-end justify-between gap-4 border-b border-neutral',
    end: 'flex flex-none items-center gap-2 pb-2',
    panel: ['rounded-sm', 'focus-ring'],
  },
  variants: {
    variant: {
      segmented: {},
      // The list sits on its container's border (TabsBar), the indicator on the line.
      line: {
        list: 'gap-6 rounded-none bg-transparent p-0',
        tab: 'h-control-lg rounded-none px-0 text-md font-medium',
        // The indicator paints with its own text colour, the current-state one.
        indicator:
          'top-auto bottom-0 h-0.5 translate-y-0 rounded-none bg-current text-primary shadow-none',
      },
    },
  },
  defaultVariants: { variant: 'segmented' },
});
