import { tv } from '#/utils/tv.js';

/**
 * A column chart's marks inside ChartPlotArea: a band per category, its columns side by
 * side at the bottom of it, one per series. The groups stand apart (chart-column.tsx keeps
 * room on both sides of each band); the columns of a group touch but for a hairline.
 */
export const chartColumnStyles = tv({
  slots: {
    columns: 'pointer-events-none absolute inset-0',
    group: 'absolute inset-y-0 flex items-end justify-center gap-px',
    // Placed from the zero line (`relative`, its foot raised to it); one under 0 hangs from it,
    // rounded at its free end.
    column: [
      'relative max-w-10 min-w-px flex-1',
      'not-data-negative:rounded-t-sm data-negative:rounded-b-sm',
    ],
  },
});
