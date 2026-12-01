import { tv } from '#/utils/tv.js';

// Out of sight (but read) until keyboard focus lands on it, then a small raised panel in the
// page's top corner, over the sidebar and the header, so nothing moves under it.
// `not-sr-only` drops the padding, so the panel's own goes under `focus:` too.
export const skipNavStyles = tv({
  base: [
    'sr-only rounded-md bg-surface text-sm font-medium text-neutral shadow-overlay focus-ring outline-none',
    'focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-50 focus:px-3 focus:py-2',
  ],
});
