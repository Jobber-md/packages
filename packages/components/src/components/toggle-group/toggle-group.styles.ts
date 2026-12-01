import { tv } from '#/utils/tv.js';

/** The prototype's `.segmented`: a quiet track, 2px around and between its segments. */
export const toggleGroupStyles = tv({
  base: [
    'inline-flex items-center gap-0.5 rounded-md bg-neutral-subtle-hover p-0.5',
    'data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch',
  ],
});
