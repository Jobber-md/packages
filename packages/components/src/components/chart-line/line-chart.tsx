import { ChartFrame, scaleOf, seriesOf, valueOf } from '#/components/chart/chart-data.js';
import type { ChartRow, DataChartProps } from '#/components/chart/chart-data.js';
import { ChartPointDot } from '#/components/chart/chart-points.js';

import { ChartLine } from './chart-line.js';

export interface LineChartProps<Row extends ChartRow> extends DataChartProps<Row> {
  /** A dot on each value, not only on the point under the pointer. */
  dots?: boolean | undefined;
}

/**
 * A line chart from data: a line per series through one value per row, broken where a row
 * has none, with its axes, grid, legend and the points a person reaches, each with its
 * tooltip. The parts it is made of (@jobber-space/components/chart, ChartLine) are there for a
 * chart of one's own.
 *
 * ```tsx
 * <LineChart
 *   data={days}
 *   x="day"
 *   series={{
 *     pass: { label: 'Pass rate', color: chartSeriesColor(0) },
 *     score: { label: 'Average score', color: 'var(--bg-success)' },
 *   }}
 *   max={100}
 *   format={(value) => `${value} %`}
 *   label="Trend by day"
 *   title="Trend by day"
 * />
 * ```
 *
 * The y axis runs from 0 (or the lowest value, under 0) to a round number over the highest
 * (`valueTicks`), unless `max` and `min` say. A server component; its numbers are written in
 * `locale`, or by `format`.
 */
export function LineChart<Row extends ChartRow>({ dots = false, ...props }: LineChartProps<Row>) {
  const lines = seriesOf(props.series);
  const scale = scaleOf(props);

  return (
    <ChartFrame
      {...props}
      scale={scale}
      highlight="line"
      marks={lines.map((line) => (
        <ChartLine
          key={line.key}
          values={props.data.map((row) => valueOf(row, line.key))}
          color={line.color}
          dots={dots}
        />
      ))}
      renderPoint={(row) =>
        lines.map((line) => {
          const value = valueOf(row, line.key);

          return value === null ? null : (
            <ChartPointDot key={line.key} value={value} color={line.color} />
          );
        })
      }
    />
  );
}
