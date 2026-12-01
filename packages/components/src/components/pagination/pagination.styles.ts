import { tv } from '#/utils/tv.js';

export const paginationStyles = tv({
  slots: {
    root: 'flex w-full justify-center',
    list: 'flex flex-row items-center gap-1',
    // A page number: quiet until hovered; the current page sits on the pressed chip.
    link: [
      'inline-flex h-control-sm min-w-7 items-center justify-center gap-1 rounded-md px-2 text-sm text-neutral tabular-nums select-none',
      // A tap within 44px on a touch screen (UX-18).
      'tap-target relative',
      'transition-[background-color,color,scale] duration-fast ease-out',
      'hover:bg-neutral-subtle-hover active:scale-press',
      'data-current:bg-neutral-subtle-pressed data-current:font-medium',
      '[&_svg]:size-icon-sm rtl:[&_svg]:-scale-x-100',
      'data-disabled:pointer-events-none data-disabled:opacity-disabled',
      'focus-ring',
    ],
    // Back and Next: a small outline button, as the prototype's steps.
    step: [
      'rounded-md border border-control bg-surface px-control-sm text-md font-medium',
      'hover:bg-neutral-subtle-hover active:bg-neutral-subtle-pressed',
    ],
    ellipsis: 'flex size-7 items-center justify-center text-neutral-subtle [&_svg]:size-icon-sm',
  },
});
