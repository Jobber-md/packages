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
    separator: 'shrink-0 text-neutral-subtle [&_svg]:size-icon-sm',
  },
});
