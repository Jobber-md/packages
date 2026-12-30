import type { CSSProperties, ReactNode } from 'react';

import { ChartNumber } from './chart-number.js';
import { ChartPoint, ChartPoints, ChartPointTooltip, ChartPointTrigger } from './chart-points.js';
import { valueTicks } from './chart-scale.js';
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
import type { ChartOrientation } from './chart.js';

/** One series of a chart drawn from data: its name, in the legend and the tooltips, and its paint. */
export interface ChartSeriesConfig {
  label: string;
  /** `chartSeriesColor(index)` or a colour of the app's that means something. */
  color: string;
}

/** A row of the data: one category (a day), its label under `x` and a value per series. */
export type ChartRow = Record<string, unknown>;

/**
 * What LineChart, ColumnChart and BarChart take alike: the data, how it reads, and the frame
 * around it. Their category axis is x, the value axis y; a BarChart's lie the other way.
 */
export interface DataChartProps<Row extends ChartRow> {
  /** A row per category, in order along the category axis. */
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
  /** The value axis's top and bottom: worked out from the data (`valueTicks`) unless given. */
  max?: number | undefined;
  min?: number | undefined;
  /** Counts of things: no step under 1, nor of 2.5. */
  integer?: boolean | undefined;
  /**
   * The language the default numbers are written in: the nearest LocaleProvider's unless given
   * (`@jobber-space/components/locale`), else the page's.
   */
  locale?: string | undefined;
  /** A value as the value axis and the tooltips write it: in `locale`'s numbers unless given. */
  format?: ((value: number) => string) | undefined;
  /** A category's label, on the category axis and atop its tooltip: the row's `x` unless given. */
  formatX?: ((row: Row, index: number) => string) | undefined;
  /** The points a person reaches, each with its tooltip: on by default; off, the chart is a picture. */
  points?: boolean | undefined;
  /** The plot's classes, its height (`h-80`): 224px by default; a BarChart's as tall as its rows. */
  plotClassName?: string | undefined;
  className?: string | undefined;
}

/** A row's value of a series, or `null` where it has none. */
export function valueOf(row: ChartRow, key: string): number | null {
  const value = row[key];

  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

/** The series in their order, each with its key. */
export function seriesOf<Row extends ChartRow>(
  series: DataChartProps<Row>['series'],
): (ChartSeriesConfig & { key: string })[] {
  return Object.entries(series).flatMap(([key, config]) => (config ? [{ key, ...config }] : []));
}

interface ChartFrameProps<Row extends ChartRow> extends DataChartProps<Row> {
  /** Which way the values run: up (lines, columns) or across (bars, the categories down). */
  orientation?: ChartOrientation | undefined;
  /** The plot's own style: a BarChart's height for its rows. */
  plotStyle?: CSSProperties | undefined;
  /** The marks, inside the plot area under the points: lines, columns. */
  marks: ReactNode;
  /** What a point's column holds: its dots on a line chart, the mark of its highest column. */
  renderPoint: (row: Row, index: number) => ReactNode;
  /**
   * What the marks are, on the plot as `data-frame`, for the CSS: a column's point shows its band,
   * a line's a line through its values.
   */
  frame: 'lines' | 'columns';
  /** The range the marks are drawn on, worked out once by the chart. */
  scale: { max: number; min: number; ticks: readonly number[] };
}

/**
 * Where each series' mark starts in a row whose marks are stacked: the sum of the values of
 * its sign before it, so the values over 0 stack up from the zero line and those under it
 * down. A missing value takes no room.
 */
export function stackOf(row: ChartRow, keys: readonly string[]) {
  let above = 0;
  let below = 0;

  return keys.map((key) => {
    const value = valueOf(row, key) ?? 0;
    const from = value < 0 ? below : above;

    if (value < 0) {
      below += value;
    } else {
      above += value;
    }

    return { key, value, from };
  });
}

/**
 * The value axis's range and ticks for the data: from it (`valueTicks`, 0 always a tick), or
 * from the `max` and `min` given, whose ticks stay inside them. Stacked, a row's reach is the
 * sum of its values over 0, and under it.
 */
export function scaleOf<Row extends ChartRow>({
  data,
  series,
  max,
  min,
  integer,
  stacked = false,
}: Pick<DataChartProps<Row>, 'data' | 'series' | 'max' | 'min' | 'integer'> & {
  stacked?: boolean | undefined;
}) {
  const keys = seriesOf(series).map(({ key }) => key);
  const values = data.flatMap((row) => {
    if (stacked) {
      return stackOf(row, keys).map(({ value, from }) => from + value);
    }

    return keys.flatMap((key) => {
      const value = valueOf(row, key);

      return value === null ? [] : [value];
    });
  });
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
 * A chart drawn from data, its frame: the header and the legend, the value axis with its
 * ticks and grid, the marks, the points with their tooltips, and the category axis. LineChart,
 * ColumnChart and BarChart give it their marks and what a point holds; a horizontal one
 * (BarChart) has its categories down the y axis and its values along x. A server component:
 * the points' tooltips are the client's, their texts written here, and the numbers in the
 * locale (ChartNumber) unless `format` writes them.
 */
export function ChartFrame<Row extends ChartRow>({
  data,
  x,
  series,
  label,
  title,
  description,
  legend,
  locale,
  format,
  formatX,
  points = true,
  plotClassName,
  plotStyle,
  className,
  marks,
  renderPoint,
  frame,
  scale,
  orientation = 'vertical',
}: ChartFrameProps<Row>) {
  const lines = seriesOf(series);
  const write = (value: number): ReactNode =>
    format ? format(value) : <ChartNumber value={value} locale={locale} />;
  const categoryOf = formatX ?? ((row: Row) => String(row[x] ?? ''));
  const count = data.length;
  const showLegend = legend ?? lines.length > 1;
  const horizontal = orientation === 'horizontal';

  const valueTicksOf = (Tick: typeof ChartAxisXTick | typeof ChartAxisYTick) =>
    scale.ticks.map((tick) => (
      <Tick key={tick} value={tick}>
        {write(tick)}
      </Tick>
    ));

  const categoryTicksOf = (Tick: typeof ChartAxisXTick | typeof ChartAxisYTick) =>
    data.map((row, index) => (
      // The rows are the categories in order: their place is their key.
      // oxlint-disable-next-line react/no-array-index-key
      <Tick key={index} index={index} count={horizontal ? undefined : count}>
        {categoryOf(row, index)}
      </Tick>
    ));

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
      <ChartPlot
        max={scale.max}
        min={scale.min}
        count={count}
        orientation={orientation}
        // The app's CSS gives it a height by this; a class given in `plotClassName` sits above it.
        data-frame={frame}
        className={plotClassName}
        style={plotStyle}
      >
        <ChartAxisY>
          {horizontal ? categoryTicksOf(ChartAxisYTick) : valueTicksOf(ChartAxisYTick)}
        </ChartAxisY>
        <ChartPlotArea>
          <ChartGrid>
            {scale.ticks.map((tick) => (
              <ChartGridLine key={tick} value={tick} />
            ))}
          </ChartGrid>
          {marks}
          {points ? (
            <ChartPoints
              aria-label={label}
              // A horizontal plot's bands are rows: ↑ ↓ move between them.
              orientation={horizontal ? 'vertical' : 'horizontal'}
            >
              {data.map((row, index) => {
                const category = categoryOf(row, index);

                return (
                  // The rows are the categories in order: their place is their key.
                  // oxlint-disable-next-line react/no-array-index-key
                  <ChartPoint key={index}>
                    <ChartPointTrigger index={index} aria-label={category}>
                      {renderPoint(row, index)}
                    </ChartPointTrigger>
                    <ChartPointTooltip side={horizontal ? 'inline-end' : 'top'}>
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
          {horizontal ? valueTicksOf(ChartAxisXTick) : categoryTicksOf(ChartAxisXTick)}
        </ChartAxisX>
      </ChartPlot>
    </Chart>
  );
}
