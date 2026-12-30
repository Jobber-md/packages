import type { CSSProperties } from 'react';

import type { ColumnChartProps } from '#/components/chart-column/column-chart.js';
import { ColumnFrame } from '#/components/chart-column/column-frame.js';
import { seriesOf } from '#/components/chart/chart-data.js';
import type { ChartRow } from '#/components/chart/chart-data.js';
import { horizontalPlotHeight } from '#/components/chart/chart-scale.js';

export type BarChartProps<Row extends ChartRow> = ColumnChartProps<Row>;

/**
 * A bar chart from data: ColumnChart on its side, for categories whose names are long (call
 * outcomes, reasons). A row of bars per category, one per series (or `stacked`), from the
 * zero line across, with the values' axis under them, its grid, the legend and the rows a
 * person reaches (↑ ↓), each with its tooltip, which has the category's whole name: beside
 * its row it takes two lines at most. The plot is as tall as its rows unless `plotClassName`
 * says (`h-80`).
 *
 * ```tsx
 * <BarChart
 *   data={outcomes}
 *   x="outcome"
 *   series={{ calls: { label: 'Calls', color: chartSeriesColor(0) } }}
 *   integer
 *   label="Calls by outcome"
 *   title="Calls by outcome"
 * />
 * ```
 *
 * Made of ColumnChart's parts in a horizontal ChartPlot (`orientation="horizontal"`), which
 * are there for a chart of one's own. A server component; its numbers are written in
 * `locale`, or by `format`. Right to left, the bars run from the right.
 */
export function BarChart<Row extends ChartRow>(props: BarChartProps<Row>) {
  const bars = props.stacked ? 1 : seriesOf(props.series).length;

  return (
    <ColumnFrame
      {...props}
      orientation="horizontal"
      // The plot's height for its rows, which required.css gives it unless `plotClassName` says.
      plotStyle={
        { '--ui-chart-height': horizontalPlotHeight(props.data.length, bars) } as CSSProperties
      }
    />
  );
}
