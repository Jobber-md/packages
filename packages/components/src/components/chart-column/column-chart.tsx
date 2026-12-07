import type { ChartRow, DataChartProps } from '#/components/chart/chart-data.js';

import { ColumnFrame } from './column-frame.js';

export interface ColumnChartProps<Row extends ChartRow> extends DataChartProps<Row> {
  /**
   * A row's series on each other, one column of their sum, those under 0 down from the zero
   * line; side by side otherwise. The axis reaches the highest sum.
   */
  stacked?: boolean | undefined;
}

/**
 * A column chart from data: a group of columns per row, one per series side by side (or
 * `stacked`), from the zero line up (or down, under 0), with its axes, grid, legend and the
 * points a person reaches, each band with its tooltip. The parts it is made of
 * (@jobber-space/components/chart, ChartColumn) are there for a chart of one's own; BarChart
 * (@jobber-space/components/chart-bar) is the same turned on its side.
 *
 * ```tsx
 * <ColumnChart
 *   data={days}
 *   x="day"
 *   series={{
 *     dialled: { label: 'Dialled', color: chartSeriesColor(0) },
 *     reached: { label: 'Reached', color: 'var(--bg-success)' },
 *   }}
 *   integer
 *   label="Calls by day"
 *   title="Calls by day"
 * />
 * ```
 */
export function ColumnChart<Row extends ChartRow>(props: ColumnChartProps<Row>) {
  return <ColumnFrame {...props} orientation="vertical" />;
}
