import type { ComponentProps, CSSProperties } from 'react';

import { bandVars, COLUMN_LENGTH, COLUMN_START, valueVars } from '#/components/chart/chart.core.js';
import { cn } from '#/utils/cn.js';

import { chartColumnStyles } from './chart-column.styles.js';

const styles = chartColumnStyles();

/*
 * The room on each side of a band, 14% of it: the groups stand apart. In the band's place,
 * not its padding, which in percent would be the whole plot's width (and in a horizontal
 * plot its width too, not its height).
 */
const GROUP_START = 'calc((var(--ui-chart-i) + 0.14) / var(--chart-count, 1) * 100%)';
const GROUP_WIDTH = 'calc(0.72 / var(--chart-count, 1) * 100%)';

/**
 * A column chart's marks, inside ChartPlotArea (@jobber-space/components/chart): a group of
 * columns per category (a day), one per series side by side (dialled, reached), from 0 up to
 * the value, or `stacked`. Server-renderable, in percent of the plot like the rest of the
 * chart. Pictures only: ChartPoints is what a person reaches and a screen reader reads, its
 * triggers with `highlight="band"` and a ChartPointMark on the group's highest value for the
 * tooltip. In a horizontal ChartPlot (`orientation="horizontal"`) they are bars, across from
 * the inline start: BarChart (@jobber-space/components/chart-bar) is made of them.
 *
 * ```tsx
 * const { max, ticks } = valueTicks(highest, { integer: true });
 *
 * <ChartPlot max={max} count={days.length} className="h-70">
 *   …
 *   <ChartPlotArea>
 *     <ChartGrid>{ticks → <ChartGridLine value={tick} />}</ChartGrid>
 *     <ChartColumns>
 *       {days → (
 *         <ChartColumnGroup index={i}>
 *           <ChartColumn value={day.dialled} color={chartSeriesColor(0)} />
 *           <ChartColumn value={day.reached} color="var(--bg-success)" />
 *         </ChartColumnGroup>
 *       )}
 *     </ChartColumns>
 *     <ChartPoints aria-label="Calls by day">
 *       {days → (
 *         <ChartPoint>
 *           <ChartPointTrigger index={i} aria-label="Oct 18" highlight="band">
 *             <ChartPointMark value={Math.max(day.dialled, day.reached)} />
 *           </ChartPointTrigger>
 *           <ChartPointTooltip>…</ChartPointTooltip>
 *         </ChartPoint>
 *       )}
 *     </ChartPoints>
 *   </ChartPlotArea>
 * </ChartPlot>
 * ```
 */
export function ChartColumns({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="chart-columns"
      aria-hidden
      className={cn(styles.columns(), className)}
      {...props}
    />
  );
}

export interface ChartColumnGroupProps extends ComponentProps<'div'> {
  /** Which category, from 0: the band's place and width, as ChartPointTrigger's. */
  index: number;
  /** How many categories, when not the plot's (ChartPlot's `count`). */
  count?: number | undefined;
  /**
   * Its columns on each other, each from the end of the one before (its `from`), the whole
   * band wide; side by side otherwise.
   */
  stacked?: boolean | undefined;
}

/** A category's band: its columns side by side, in the order of the series, or stacked. */
export function ChartColumnGroup({
  index,
  count,
  stacked = false,
  className,
  style,
  ...props
}: ChartColumnGroupProps) {
  return (
    <div
      data-slot="chart-column-group"
      data-stacked={stacked ? '' : undefined}
      className={cn(styles.group(), className)}
      style={{ ...bandVars(index, count, { start: GROUP_START, width: GROUP_WIDTH }), ...style }}
      {...props}
    />
  );
}

export interface ChartColumnProps extends Omit<ComponentProps<'div'>, 'color'> {
  /** The value, from the zero line up, or down under 0: a count, a sum, a change. */
  value: number;
  /**
   * Where it starts, in a stacked group: the end of the columns of its sign under it (the sum
   * of the values before it), so it reaches `from + value`. 0, the zero line, by default.
   */
  from?: number | undefined;
  /** The y axis's range, when not the plot's (ChartPlot's `max`, `min`): 0–100 by default. */
  max?: number | undefined;
  min?: number | undefined;
  /** The series' paint: `chartSeriesColor(index)` or a role, `var(--bg-success)`. */
  color: string;
}

/**
 * A series' column in its group, as tall as its value (as long, a bar in a horizontal plot).
 * Above nothing, a hairline still shows it.
 */
export function ChartColumn({
  value,
  from,
  max,
  min,
  color,
  className,
  style,
  ...props
}: ChartColumnProps) {
  return (
    <div
      data-slot="chart-column"
      data-negative={value < 0 ? '' : undefined}
      // A value too small to draw still differs from none: only 0 has no hairline.
      data-zero={value === 0 ? '' : undefined}
      className={cn(styles.column(), className)}
      style={
        {
          // From where it starts: up (or across) for a value over 0, down (or back) under it.
          ...valueVars((from ?? 0) + value, max, min),
          ...(from === undefined ? {} : { '--ui-chart-from': from }),
          '--ui-chart-start': COLUMN_START,
          '--ui-chart-length': COLUMN_LENGTH,
          backgroundColor: color,
          ...style,
        } as CSSProperties
      }
      {...props}
    />
  );
}
