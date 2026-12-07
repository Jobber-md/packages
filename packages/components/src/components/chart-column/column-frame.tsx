import type { CSSProperties } from 'react';

import { ChartFrame, scaleOf, seriesOf, stackOf, valueOf } from '#/components/chart/chart-data.js';
import type { ChartRow } from '#/components/chart/chart-data.js';
import { ChartPointMark } from '#/components/chart/chart-points.js';
import type { ChartOrientation } from '#/components/chart/chart.js';

import { ChartColumn, ChartColumnGroup, ChartColumns } from './chart-column.js';
import type { ColumnChartProps } from './column-chart.js';

interface ColumnFrameProps<Row extends ChartRow> extends ColumnChartProps<Row> {
  /** Columns up (ColumnChart) or bars across (BarChart). */
  orientation: ChartOrientation;
  plotStyle?: CSSProperties | undefined;
}

/*
 * A chart of columns or bars from data, the one ColumnChart and BarChart share: a group per
 * row, its series side by side or stacked, in a vertical plot or a horizontal one. The same
 * parts draw both; the plot's orientation turns them.
 */
export function ColumnFrame<Row extends ChartRow>({
  stacked = false,
  ...props
}: ColumnFrameProps<Row>) {
  const keys = seriesOf(props.series).map(({ key }) => key);
  const colors = new Map(seriesOf(props.series).map(({ key, color }) => [key, color]));
  const scale = scaleOf({ ...props, stacked });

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
            <ChartColumnGroup key={index} index={index} stacked={stacked}>
              {stacked
                ? stackOf(row, keys).map(({ key, value, from }) => (
                    <ChartColumn
                      key={key}
                      value={value}
                      from={from}
                      color={colors.get(key) ?? ''}
                    />
                  ))
                : keys.map((key) => (
                    <ChartColumn
                      key={key}
                      value={valueOf(row, key) ?? 0}
                      color={colors.get(key) ?? ''}
                    />
                  ))}
            </ChartColumnGroup>
          ))}
        </ChartColumns>
      }
      // The tooltip points at the group's furthest reach over 0, or the zero line.
      renderPoint={(row) => (
        <ChartPointMark
          value={
            stacked
              ? stackOf(row, keys).reduce((sum, { value }) => sum + Math.max(value, 0), 0)
              : Math.max(0, ...keys.map((key) => valueOf(row, key) ?? 0))
          }
        />
      )}
    />
  );
}
