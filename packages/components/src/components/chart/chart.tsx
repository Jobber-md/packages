import type { ComponentProps } from 'react';

import { cn } from '#/utils/cn.js';

import { categoryLabelClasses, categoryPosition, valuePosition } from './chart.core.js';
import { chartStyles } from './chart.styles.js';

const styles = chartStyles();

/*
 * The frame around a chart: a title and description, the chart itself and a legend, and
 * the plot a line chart draws on. Server-renderable: no state, and every mark is placed in
 * percent of the plot (chart.core.ts), so nothing is measured. The points a person can
 * hover, focus and read are ChartPoints (chart-points.tsx); the marks, @jobber-space/components/chart-line.
 *
 *   <ChartPlot className="h-70">
 *     <ChartAxisY>{ticks → <ChartAxisYTick value={tick}>{label}</ChartAxisYTick>}</ChartAxisY>
 *     <ChartPlotArea>
 *       <ChartGrid>{ticks → <ChartGridLine value={tick} />}</ChartGrid>
 *       <ChartLine values={…} color={…} />, its ChartDots
 *       <ChartPoints aria-label={…}>{categories → <ChartPoint>…</ChartPoint>}</ChartPoints>
 *     </ChartPlotArea>
 *     <ChartAxisX>{categories → <ChartAxisXTick index={i} count={n}>{label}</ChartAxisXTick>}</ChartAxisX>
 *   </ChartPlot>
 */

/** Keeps its own `data-slot` when another part renders it (`<Card render={<Chart />}>`). */
export function Chart({ className, ...props }: ComponentProps<'figure'>) {
  return <figure {...props} data-slot="chart-root" className={cn(styles.root(), className)} />;
}

export function ChartHeader({ className, ...props }: ComponentProps<'figcaption'>) {
  return (
    <figcaption data-slot="chart-header" className={cn(styles.header(), className)} {...props} />
  );
}

export function ChartTitle({ className, ...props }: ComponentProps<'span'>) {
  return <span data-slot="chart-title" className={cn(styles.title(), className)} {...props} />;
}

export function ChartDescription({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span
      data-slot="chart-description"
      className={cn(styles.description(), className)}
      {...props}
    />
  );
}

export function ChartLegend({ className, ...props }: ComponentProps<'ul'>) {
  return <ul data-slot="chart-legend" className={cn(styles.legend(), className)} {...props} />;
}

export function ChartLegendItem({ className, ...props }: ComponentProps<'li'>) {
  return (
    <li data-slot="chart-legend-item" className={cn(styles.legendItem(), className)} {...props} />
  );
}

/** The colour of a series: its `color` is the same paint the mark uses (`chartSeriesColor(index)` or a role). */
export function ChartLegendSwatch({
  className,
  color,
  style,
  ...props
}: ComponentProps<'span'> & { color: string }) {
  return (
    <span
      data-slot="chart-legend-swatch"
      aria-hidden
      className={cn(styles.swatch(), className)}
      style={{ backgroundColor: color, ...style }}
      {...props}
    />
  );
}

/**
 * The plot and its axes, as tall as its `className` says (`h-70`). Its width decides how
 * many x labels show: a container query, so the server's HTML is already right.
 */
export function ChartPlot({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="chart-plot" className={cn(styles.plot(), className)} {...props} />;
}

/** Where the marks are drawn: their positions are percent of this box. */
export function ChartPlotArea({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div data-slot="chart-plot-area" className={cn(styles.plotArea(), className)} {...props} />
  );
}

/** A value's place on the y axis: `value` between `min` (0) and `max` (100). */
interface ValueProps {
  value: number;
  max?: number;
  min?: number;
}

/** The y axis's labels, beside the plot. Visual only: the points say the values. */
export function ChartAxisY({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="chart-axis-y"
      aria-hidden
      className={cn(styles.axisY(), className)}
      {...props}
    />
  );
}

/** A label of the y axis, centred on its value's height. */
export function ChartAxisYTick({
  value,
  max,
  min,
  className,
  style,
  ...props
}: ComponentProps<'span'> & ValueProps) {
  return (
    <span
      data-slot="chart-axis-y-tick"
      className={cn(styles.axisYTick(), className)}
      style={{ bottom: `${valuePosition(value, max, min)}%`, ...style }}
      {...props}
    />
  );
}

/** The x axis's labels, under the plot. Visual only: each point's trigger has the name. */
export function ChartAxisX({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="chart-axis-x"
      aria-hidden
      className={cn(styles.axisX(), className)}
      {...props}
    />
  );
}

/** A category's label, under its point. Where they don't all fit, every second, third… shows. */
export function ChartAxisXTick({
  index,
  count,
  className,
  style,
  ...props
}: ComponentProps<'span'> & { index: number; count: number }) {
  return (
    <span
      data-slot="chart-axis-x-tick"
      className={cn(styles.axisXTick(), ...categoryLabelClasses(index, count), className)}
      style={{ left: `${categoryPosition(index, count)}%`, ...style }}
      {...props}
    />
  );
}

/** The value lines across the plot, behind the marks. */
export function ChartGrid({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div data-slot="chart-grid" aria-hidden className={cn(styles.grid(), className)} {...props} />
  );
}

export function ChartGridLine({
  value,
  max,
  min,
  className,
  style,
  ...props
}: ComponentProps<'div'> & ValueProps) {
  return (
    <div
      data-slot="chart-grid-line"
      className={cn(styles.gridLine(), className)}
      style={{ bottom: `${valuePosition(value, max, min)}%`, ...style }}
      {...props}
    />
  );
}

/*
 * What a point's tooltip shows (inside ChartPointTooltip): a title for the point
 * ("Date: Oct 18") and a list of named values with their series' colour.
 */

export function ChartTooltipTitle({ className, ...props }: ComponentProps<'p'>) {
  return (
    <p
      data-slot="chart-tooltip-title"
      className={cn(styles.tooltipTitle(), className)}
      {...props}
    />
  );
}

/** A longer text under the title, such as a question's wording; three lines at most. */
export function ChartTooltipDescription({ className, ...props }: ComponentProps<'p'>) {
  return (
    <p
      data-slot="chart-tooltip-description"
      className={cn(styles.tooltipDescription(), className)}
      {...props}
    />
  );
}

export function ChartTooltipList({ className, ...props }: ComponentProps<'dl'>) {
  return (
    <dl data-slot="chart-tooltip-list" className={cn(styles.tooltipList(), className)} {...props} />
  );
}

export function ChartTooltipItem({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="chart-tooltip-item"
      className={cn(styles.tooltipItem(), className)}
      {...props}
    />
  );
}

/** The series' colour, the same paint as its mark and legend swatch. */
export function ChartTooltipSwatch({
  className,
  color,
  style,
  ...props
}: ComponentProps<'span'> & { color: string }) {
  return (
    <span
      data-slot="chart-tooltip-swatch"
      aria-hidden
      className={cn(styles.swatch(), className)}
      style={{ backgroundColor: color, ...style }}
      {...props}
    />
  );
}

export function ChartTooltipLabel({ className, ...props }: ComponentProps<'dt'>) {
  return (
    <dt
      data-slot="chart-tooltip-label"
      className={cn(styles.tooltipLabel(), className)}
      {...props}
    />
  );
}

export function ChartTooltipValue({ className, ...props }: ComponentProps<'dd'>) {
  return (
    <dd
      data-slot="chart-tooltip-value"
      className={cn(styles.tooltipValue(), className)}
      {...props}
    />
  );
}
