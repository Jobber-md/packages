import type { ReactNode } from 'react';

import { ChartPoint, ChartPoints, ChartPointTooltip, ChartPointTrigger } from './chart-points.js';
import { valueTicks } from './chart.core.js';
import {
  Chart,
  ChartAxisX,
  ChartAxisXTick,
  ChartAxisY,
  ChartAxisYTick,
  ChartDescription,
  ChartGrid,
  ChartGridLine,
  ChartHeader,
  ChartLegend,
  ChartLegendItem,
  ChartLegendSwatch,
  ChartPlot,
  ChartPlotArea,
  ChartTitle,
  ChartTooltipItem,
  ChartTooltipLabel,
  ChartTooltipList,
  ChartTooltipSwatch,
  ChartTooltipTitle,
  ChartTooltipValue,
} from './chart.js';

/** One series of a chart drawn from data: its name, in the legend and the tooltips, and its paint. */
export interface ChartSeriesConfig {
  label: string;
  /** `chartSeriesColor(index)` or a role that means something, `var(--bg-success)`. */
  color: string;
}

/** A row of the data: one category (a day), its label under `x` and a value per series. */
export type ChartRow = Record<string, unknown>;

/** What LineChart and ColumnChart take alike: the data, how it reads, and the frame around it. */
export interface DataChartProps<Row extends ChartRow> {
  /** A row per category, in order along x. */
  data: readonly Row[];
  /** The key of the category's label in a row: `'day'`. */
  x: keyof Row & string;
  /** The series, by the key of their value in a row, in the order they draw: `{ calls: { label, color } }`. */
  series: Partial<Record<keyof Row & string, ChartSeriesConfig>>;
  /** What a screen reader calls the chart's points ("Calls by day"); the title too, unless given. */
  label: string;
  title?: ReactNode;
  description?: ReactNode;
  /** The series' names and paints over the plot: shown with two series or more by default. */
  legend?: boolean | undefined;
  /** The y axis's top and bottom: worked out from the data (`valueTicks`) unless given. */
  max?: number | undefined;
  min?: number | undefined;
  /** Counts of things: no step under 1, nor of 2.5. */
  integer?: boolean | undefined;
  /** The language the default numbers are written in: `en` unless given. */
  locale?: string | undefined;
  /** A value as the y axis and the tooltips write it: in `locale`'s numbers unless given. */
  format?: ((value: number) => string) | undefined;
  /** A category's label, under the x axis and atop its tooltip: the row's `x` unless given. */
  formatX?: ((row: Row, index: number) => string) | undefined;
  /** The points a person reaches, each with its tooltip: on by default; off, the chart is a picture. */
  points?: boolean | undefined;
  /** The plot's height: `h-56` by default. */
  plotClassName?: string | undefined;
  className?: string | undefined;
}

/** A row's value of a series, or `null` where it has none. */
export function valueOf(row: ChartRow, key: string): number | null {
  const value = row[key];

  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

/** The series in their order, each with its key. */
export function seriesOf<Row extends ChartRow>(series: DataChartProps<Row>['series']) {
  return Object.entries(series).flatMap(([key, config]) =>
    config ? [{ key, ...(config as ChartSeriesConfig) }] : [],
  );
}

interface ChartFrameProps<Row extends ChartRow> extends DataChartProps<Row> {
  /** The marks, inside the plot area under the points: lines, columns. */
  marks: ReactNode;
  /** What a point's column holds: its dots on a line chart, the mark of its highest column. */
  renderPoint: (row: Row, index: number) => ReactNode;
  /** What a hovered point shows across the plot: a line, or its band. */
  highlight: 'line' | 'band';
  /** The range the marks are drawn on, worked out once by the chart. */
  scale: { max: number; min: number; ticks: readonly number[] };
}

/**
 * The y axis's range and ticks for the data: from it (`valueTicks`, 0 always a tick), or from
 * the `max` and `min` given, whose ticks stay inside them.
 */
export function scaleOf<Row extends ChartRow>({
  data,
  series,
  max,
  min,
  integer,
}: Pick<DataChartProps<Row>, 'data' | 'series' | 'max' | 'min' | 'integer'>) {
  const values = data.flatMap((row) =>
    seriesOf(series).flatMap(({ key }) => {
      const value = valueOf(row, key);

      return value === null ? [] : [value];
    }),
  );
  const highest = max ?? Math.max(0, ...values);
  const lowest = min ?? Math.min(0, ...values);
  const found = valueTicks(highest, { min: lowest, integer: integer ?? false });

  if (max === undefined && min === undefined) {
    return found;
  }

  const top = max ?? found.max;
  const bottom = min ?? found.min;

  return {
    max: top,
    min: bottom,
    ticks: found.ticks.filter((tick) => tick <= top && tick >= bottom),
  };
}

/**
 * A chart drawn from data, its frame: the header and the legend, the y axis with its ticks
 * and grid, the marks, the points with their tooltips, and the x axis. LineChart and
 * ColumnChart give it their marks and what a point holds. A server component: the points'
 * tooltips are the client's, their texts written here.
 */
export function ChartFrame<Row extends ChartRow>({
  data,
  x,
  series,
  label,
  title,
  description,
  legend,
  locale = 'en',
  format,
  formatX,
  points = true,
  plotClassName = 'h-56',
  className,
  marks,
  renderPoint,
  highlight,
  scale,
}: ChartFrameProps<Row>) {
  const lines = seriesOf(series);
  const number = new Intl.NumberFormat(locale);
  const write = format ?? ((value: number) => number.format(value));
  const categoryOf = formatX ?? ((row: Row) => String(row[x] ?? ''));
  const count = data.length;
  const showLegend = legend ?? lines.length > 1;

  return (
    <Chart className={className}>
      {title || description ? (
        <ChartHeader>
          {title ? <ChartTitle>{title}</ChartTitle> : null}
          {description ? <ChartDescription>{description}</ChartDescription> : null}
        </ChartHeader>
      ) : null}
      {showLegend ? (
        <ChartLegend>
          {lines.map((line) => (
            <ChartLegendItem key={line.key}>
              <ChartLegendSwatch color={line.color} />
              {line.label}
            </ChartLegendItem>
          ))}
        </ChartLegend>
      ) : null}
      <ChartPlot max={scale.max} min={scale.min} count={count} className={plotClassName}>
        <ChartAxisY>
          {scale.ticks.map((tick) => (
            <ChartAxisYTick key={tick} value={tick}>
              {write(tick)}
            </ChartAxisYTick>
          ))}
        </ChartAxisY>
        <ChartPlotArea>
          <ChartGrid>
            {scale.ticks.map((tick) => (
              <ChartGridLine key={tick} value={tick} />
            ))}
          </ChartGrid>
          {marks}
          {points ? (
            <ChartPoints aria-label={label}>
              {data.map((row, index) => {
                const category = categoryOf(row, index);

                return (
                  // The rows are the categories in order: their place is their key.
                  // oxlint-disable-next-line react/no-array-index-key
                  <ChartPoint key={index}>
                    <ChartPointTrigger index={index} aria-label={category} highlight={highlight}>
                      {renderPoint(row, index)}
                    </ChartPointTrigger>
                    <ChartPointTooltip>
                      <ChartTooltipTitle>{category}</ChartTooltipTitle>
                      <ChartTooltipList>
                        {lines.map((line) => {
                          const value = valueOf(row, line.key);

                          return (
                            <ChartTooltipItem key={line.key}>
                              <ChartTooltipSwatch color={line.color} />
                              <ChartTooltipLabel>{line.label}</ChartTooltipLabel>
                              <ChartTooltipValue>
                                {value === null ? '—' : write(value)}
                              </ChartTooltipValue>
                            </ChartTooltipItem>
                          );
                        })}
                      </ChartTooltipList>
                    </ChartPointTooltip>
                  </ChartPoint>
                );
              })}
            </ChartPoints>
          ) : null}
        </ChartPlotArea>
        <ChartAxisX>
          {data.map((row, index) => (
            // oxlint-disable-next-line react/no-array-index-key
            <ChartAxisXTick key={index} index={index} count={count}>
              {categoryOf(row, index)}
            </ChartAxisXTick>
          ))}
        </ChartAxisX>
      </ChartPlot>
    </Chart>
  );
}
