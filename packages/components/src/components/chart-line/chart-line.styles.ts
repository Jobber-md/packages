import { tv } from '#/utils/tv.js';

export const chartLineStyles = tv({
  slots: {
    // Stretched over the plot: its path keeps a 2px stroke whatever the box's shape.
    line: 'pointer-events-none absolute inset-0 size-full overflow-visible',
    path: 'fill-none stroke-2 [stroke-linecap:round] [stroke-linejoin:round]',
    dot: 'pointer-events-none absolute size-1.5 -translate-1/2 rounded-full',
  },
});
