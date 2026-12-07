import { ChartFrame, scaleOf, seriesOf, valueOf } from '#/components/chart/chart-data.js';
import type { ChartRow, DataChartProps } from '#/components/chart/chart-data.js';
import { ChartPointMark } from '#/components/chart/chart-points.js';

import { ChartColumn, ChartColumnGroup, ChartColumns } from './chart-column.js';

export type ColumnChartProps<Row extends ChartRow> = DataChartProps<Row>;

/**
 * A column chart from data: a group of columns per row, one per series side by side, from the
 * zero line up (or down, under 0), with its axes, grid, legend and the points a person
 * reaches, each band with its tooltip. The parts it is made of (@jobber-space/components/chart,
 * ChartColumn) are there for a chart of one's own.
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
  const lines = seriesOf(props.series);
  const scale = scaleOf(props);

  return (
    <ChartFrame
      {...props}
      scale={scale}
      highlight="band"
      marks={
        <ChartColumns>
          {props.data.map((row, index) => (
            // The rows are the categories in order: their place is their key.
            // oxlint-disable-next-line react/no-array-index-key
            <ChartColumnGroup key={index} index={index}>
              {lines.map((line) => (
                <ChartColumn
                  key={line.key}
                  value={valueOf(row, line.key) ?? 0}
                  color={line.color}
                />
              ))}
            </ChartColumnGroup>
          ))}
        </ChartColumns>
      }
      // The tooltip points at the band's highest column, or the zero line under it.
      renderPoint={(row) => (
        <ChartPointMark value={Math.max(0, ...lines.map((line) => valueOf(row, line.key) ?? 0))} />
      )}
    />
  );
}
