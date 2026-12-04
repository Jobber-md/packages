import type { ComponentProps } from 'react';

import {
  categoryVars,
  COLUMN_BOTTOM,
  COLUMN_HEIGHT,
  valueVars,
} from '#/components/chart/chart.core.js';
import { cn } from '#/utils/cn.js';

import { chartColumnStyles } from './chart-column.styles.js';

const styles = chartColumnStyles();

/*
 * The room on each side of a band, 14% of it: the groups stand apart. In the band's place,
 * not its padding, which in percent would be the whole plot's width.
 */
const GROUP_START = 'calc((var(--ui-chart-i) + 0.14) / var(--chart-count, 1) * 100%)';
const GROUP_WIDTH = 'calc(0.72 / var(--chart-count, 1) * 100%)';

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
}

/** A category's band: its columns side by side, in the order of the series. */
export function ChartColumnGroup({
  index,
  count,
  className,
  style,
  ...props
}: ChartColumnGroupProps) {
  return (
    <div
      data-slot="chart-column-group"
      className={cn(styles.group(), className)}
      style={{
        ...categoryVars(index, count),
        insetInlineStart: GROUP_START,
        width: GROUP_WIDTH,
        ...style,
      }}
      {...props}
    />
  );
}

export interface ChartColumnProps extends Omit<ComponentProps<'div'>, 'color'> {
  /** The value, from the zero line up, or down under 0: a count, a sum, a change. */
  value: number;
  /** The y axis's range, when not the plot's (ChartPlot's `max`, `min`): 0–100 by default. */
  max?: number | undefined;
  min?: number | undefined;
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
  return (
    <div
      data-slot="chart-column"
      data-negative={value < 0 ? '' : undefined}
      className={cn(styles.column(), className)}
      style={{
        ...valueVars(value, max, min),
        // From the zero line: up for a value over 0, down for one under it.
        bottom: COLUMN_BOTTOM,
        height: COLUMN_HEIGHT,
        // A value too small to draw still differs from none.
        minHeight: value === 0 ? 0 : 1,
        backgroundColor: color,
        ...style,
      }}
      {...props}
    />
  );
}
