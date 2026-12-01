import { tv } from '#/utils/tv.js';

export const fieldsetStyles = tv({
  slots: {
    root: 'flex flex-col gap-4',
    // A group of fields is titled like a group on the page.
    legend: 'text-heading-3 text-neutral',
  },
});
