import { tv } from '#/utils/tv.js';

/**
 * A column chart's marks inside ChartPlotArea: a band per category, its columns side by
 * side at the bottom of it, one per series, or stacked on each other. The groups stand apart
 * (chart-column.tsx keeps room on both sides of each band); the columns of a group touch but
 * for a hairline. In a horizontal plot (ChartPlot's `orientation`) the same parts are bars:
 * each band a row, its bars from the inline start across.
 */
export const chartColumnStyles = tv({
  slots: {
    columns: 'pointer-events-none absolute inset-0',
    group: [
      'group/chart-column-group absolute flex justify-center gap-px',
      'group-data-[orientation=vertical]/chart-plot:inset-y-0 group-data-[orientation=vertical]/chart-plot:start-(--ui-chart-band-at) group-data-[orientation=vertical]/chart-plot:w-(--ui-chart-band) group-data-[orientation=vertical]/chart-plot:items-end',
      'group-data-[orientation=horizontal]/chart-plot:inset-x-0 group-data-[orientation=horizontal]/chart-plot:top-(--ui-chart-band-at) group-data-[orientation=horizontal]/chart-plot:h-(--ui-chart-band) group-data-[orientation=horizontal]/chart-plot:flex-col group-data-[orientation=horizontal]/chart-plot:items-start',
    ],
    // Placed from where it starts (`relative`, shifted from the axis's start to it): the zero
    // line, or the end of the column under it in a stack, whose columns lie over each other
    // (`absolute`, the whole band wide). Rounded at its free end, unless stacked.
    column: [
      'relative flex-1',
      'group-data-stacked/chart-column-group:absolute group-data-stacked/chart-column-group:m-auto group-data-stacked/chart-column-group:rounded-none!',
      'group-data-[orientation=vertical]/chart-plot:inset-x-0 group-data-[orientation=vertical]/chart-plot:bottom-(--ui-chart-start) group-data-[orientation=vertical]/chart-plot:h-(--ui-chart-length)',
      'group-data-[orientation=vertical]/chart-plot:max-w-10 group-data-[orientation=vertical]/chart-plot:min-w-px group-data-[orientation=vertical]/chart-plot:not-data-zero:min-h-px',
      'group-data-[orientation=vertical]/chart-plot:not-data-negative:rounded-t-sm group-data-[orientation=vertical]/chart-plot:data-negative:rounded-b-sm',
      'group-data-[orientation=horizontal]/chart-plot:inset-y-0 group-data-[orientation=horizontal]/chart-plot:start-(--ui-chart-start) group-data-[orientation=horizontal]/chart-plot:w-(--ui-chart-length)',
      'group-data-[orientation=horizontal]/chart-plot:max-h-10 group-data-[orientation=horizontal]/chart-plot:min-h-px group-data-[orientation=horizontal]/chart-plot:not-data-zero:min-w-px',
      'group-data-[orientation=horizontal]/chart-plot:not-data-negative:rounded-e-sm group-data-[orientation=horizontal]/chart-plot:data-negative:rounded-s-sm',
    ],
  },
});
