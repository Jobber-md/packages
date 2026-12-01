import { tv } from '#/utils/tv.js';

export const menubarStyles = tv({
  // ui-sdk sets data-orientation from the `orientation` prop (default horizontal).
  base: [
    'flex items-center gap-1 rounded-lg border border-neutral bg-surface p-1',
    'data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch',
  ],
});
