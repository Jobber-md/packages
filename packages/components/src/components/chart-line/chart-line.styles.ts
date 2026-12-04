import { tv } from '#/utils/tv.js';

export const chartLineStyles = tv({
  slots: {
    // Stretched over the plot, mirrored right to left as the categories are: its path keeps
    // its stroke whatever the box's shape (--chart-line-width, 2px otherwise).
    line: 'pointer-events-none absolute inset-0 size-full overflow-visible rtl:-scale-x-100',
    path: 'fill-none [stroke-width:var(--chart-line-width,2px)] [stroke-linecap:round] [stroke-linejoin:round]',
    dot: 'pointer-events-none absolute size-1.5 -translate-1/2 rounded-full rtl:translate-x-1/2',
  },
});
