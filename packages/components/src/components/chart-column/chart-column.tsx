import type { ComponentProps } from 'react';

import { valuePosition } from '#/components/chart/chart.core.js';
import { cn } from '#/utils/cn.js';

import { chartColumnStyles } from './chart-column.styles.js';

const styles = chartColumnStyles();

/*
 * The room on each side of a band, as a share of it: the groups stand apart. In the band's
 * place, not its padding, which in percent would be the whole plot's width.
 */
const BAND_ROOM = 0.14;

/**
 * A column chart's marks, inside ChartPlotArea (@jobber-space/components/chart): a group of
 * columns per category (a day), one per series side by side (dialled, reached), from 0 up to
 * the value. Server-renderable, in percent of the plot like the rest of the chart. Pictures
 * only: ChartPoints is what a person reaches and a screen reader reads, its triggers with
 * `highlight="band"` and a ChartPointMark on the group's highest value for the tooltip.
 *
 * ```tsx
 * const { max, ticks } = valueTicks(highest, { integer: true });
 *
 * <ChartPlotArea>
 *   <ChartGrid>{ticks → <ChartGridLine value={tick} max={max} />}</ChartGrid>
 *   <ChartColumns>
 *     {days → (
 *       <ChartColumnGroup index={i} count={days.length}>
 *         <ChartColumn value={day.dialled} max={max} color={chartSeriesColor(0)} />
 *         <ChartColumn value={day.reached} max={max} color="var(--bg-success)" />
 *       </ChartColumnGroup>
 *     )}
 *   </ChartColumns>
 *   <ChartPoints aria-label="Calls by day">
 *     {days → (
 *       <ChartPoint>
 *         <ChartPointTrigger index={i} count={days.length} aria-label="Oct 18" highlight="band">
 *           <ChartPointMark value={Math.max(day.dialled, day.reached)} max={max} />
 *         </ChartPointTrigger>
 *         <ChartPointTooltip>…</ChartPointTooltip>
 *       </ChartPoint>
 *     )}
 *   </ChartPoints>
 * </ChartPlotArea>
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
  /** Which of `count` categories, from 0: the band's place and width, as ChartPointTrigger's. */
  index: number;
  count: number;
}

/** A category's band: its columns side by side, in the order of the series. */
export function ChartColumnGroup({
  index,
  count,
  className,
  style,
  ...props
}: ChartColumnGroupProps) {
  const band = 100 / Math.max(count, 1);

  return (
    <div
      data-slot="chart-column-group"
      className={cn(styles.group(), className)}
      style={{
        left: `${(index + BAND_ROOM) * band}%`,
        width: `${(1 - 2 * BAND_ROOM) * band}%`,
        ...style,
      }}
      {...props}
    />
  );
}

export interface ChartColumnProps extends Omit<ComponentProps<'div'>, 'color'> {
  /** The value, from `min` up: a count, a sum. */
  value: number;
  /** The y axis's range: 0–100 by default; `valueTicks(highest).max` for counts. */
  max?: number;
  min?: number;
  /** The series' paint: `chartSeriesColor(index)` or a role, `var(--bg-success)`. */
  color: string;
}

/** A series' column in its group, as tall as its value. Above nothing, a hairline still shows it. */
export function ChartColumn({
  value,
  max,
  min,
  color,
  className,
  style,
  ...props
}: ChartColumnProps) {
  const height = valuePosition(value, max, min);

  return (
    <div
      data-slot="chart-column"
      className={cn(styles.column(), className)}
      style={{
        height: `${height}%`,
        // A value too small to draw still differs from none.
        minHeight: value > (min ?? 0) ? 1 : 0,
        backgroundColor: color,
        ...style,
      }}
      {...props}
    />
  );
}
