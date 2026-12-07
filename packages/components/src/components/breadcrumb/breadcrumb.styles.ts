import { tv } from '#/utils/tv.js';

export const breadcrumbStyles = tv({
  slots: {
    list: 'flex min-w-0 flex-nowrap items-center gap-1 text-md font-medium whitespace-nowrap text-neutral-muted',
    item: 'inline-flex min-w-0 items-center gap-1',
    link: [
      'truncate rounded-sm transition-colors duration-fast ease-out hover:text-neutral',
      'focus-ring',
    ],
    page: 'truncate text-neutral',
    // The chevron points the way the trail reads: mirrored right to left.
    separator: 'shrink-0 text-neutral-subtle [&_svg]:size-icon-sm rtl:[&_svg]:-scale-x-100',
    // The pages left out of a long trail: a dot-dot-dot as tall as the text, or a menu's
    // trigger that lists them (then a button, with its focus ring and a tap within 44px).
    ellipsis: [
      'relative inline-flex size-6 shrink-0 items-center justify-center rounded-sm [&_svg]:size-icon-sm',
      '[&:is(button)]:tap-target [&:is(button)]:transition-colors [&:is(button)]:hover:text-neutral',
      'focus-ring',
    ],
  },
});
