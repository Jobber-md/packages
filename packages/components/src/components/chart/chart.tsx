import type { ComponentProps } from 'react';

import { cn } from '#/utils/cn.js';

import {
  CATEGORY_MIDDLE,
  categoryLabelClasses,
  categoryVars,
  plotVars,
  VALUE_AT,
  valueAtVars,
  valueVars,
} from './chart.core.js';
import { chartStyles } from './chart.styles.js';

const styles = chartStyles();

/**
 * Keeps its own `data-slot` when another part renders it (`<Card render={<Chart />}>`).
 *
 * The frame around a chart: a title and description, the chart itself and a legend, and
 * the plot a line chart draws on. Server-renderable: no state, and every mark is placed in
 * percent of the plot (chart.core.ts), so nothing is measured. The points a person can
 * hover, focus and read are ChartPoints (chart-points.tsx); the marks, @jobber-space/components/chart-line.
 *
 * ```tsx
 * const { max, ticks } = valueTicks(highest);
 *
 * <ChartPlot max={max} count={days.length} className="h-70">
 *   <ChartAxisY>{ticks → <ChartAxisYTick value={tick}>{label}</ChartAxisYTick>}</ChartAxisY>
 *   <ChartPlotArea>
 *     <ChartGrid>{ticks → <ChartGridLine value={tick} />}</ChartGrid>
 *     <ChartLine values={…} color={…} dots />
 *     <ChartPoints aria-label={…}>{categories → <ChartPoint>…</ChartPoint>}</ChartPoints>
 *   </ChartPlotArea>
 *   <ChartAxisX>{categories → <ChartAxisXTick index={i} count={n}>{label}</ChartAxisXTick>}</ChartAxisX>
 * </ChartPlot>
 * ```
 *
 * The range (`max`, `min`) and the number of categories (`count`) are the plot's, given once:
 * every mark inside takes them, and sets only its value or its category's index.
 */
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
 * Which way a plot's values run: up from the bottom (`vertical`: lines, columns) or across
 * from the inline start (`horizontal`: bars, the categories down the y axis).
 */
export type ChartOrientation = 'vertical' | 'horizontal';

export interface ChartPlotProps extends ComponentProps<'div'> {
  /** The value axis's range, for every mark inside: 0–100 by default; `valueTicks(highest).max` for counts. */
  max?: number | undefined;
  min?: number | undefined;
  /** How many categories, for every mark inside: the days, the attempts, the reasons. */
  count?: number | undefined;
  /**
   * Which way the values run: up (`vertical`, by default) or across (`horizontal`, bars).
   * The marks, grid and points inside turn with it; the axes take what they show, ticks with
   * a `value` or with an `index`, so a horizontal plot's y axis has the categories.
   */
  orientation?: ChartOrientation | undefined;
}

/**
 * The plot and its axes, as tall as its `className` says (`h-70`). Its width decides how
 * many x labels show: a container query, so the server's HTML is already right. Its range
 * and its number of categories go to the marks inside as CSS variables (`--chart-max`,
 * `--chart-min`, `--chart-count`), its orientation as `data-orientation`; the y axis's labels
 * are as wide as a project sets (`--chart-axis-y-width`; 36px otherwise, and up to 144px or
 * 40% of the plot for a horizontal plot's categories).
 */
export function ChartPlot({
  max,
  min,
  count,
  orientation = 'vertical',
  className,
  style,
  ...props
}: ChartPlotProps) {
  return (
    <div
      data-slot="chart-plot"
      data-orientation={orientation}
      className={cn(styles.plot(), className)}
      style={{ ...plotVars(max, min, count), ...style }}
      {...props}
    />
  );
}

/** Where the marks are drawn: their positions are percent of this box. */
export function ChartPlotArea({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div data-slot="chart-plot-area" className={cn(styles.plotArea(), className)} {...props} />
  );
}

/** A value's place on the value axis: `value` between the plot's `min` and `max`, or the mark's own. */
interface ValueProps {
  value: number;
  max?: number | undefined;
  min?: number | undefined;
}

/** A category's place on the category axis: the `index`-th of the plot's `count`, or its own. */
interface CategoryProps {
  index: number;
  count?: number | undefined;
}

/** A tick is a value's, placed by `value`, or a category's, placed by `index`. */
type TickProps =
  | (ValueProps & { index?: never; count?: never })
  | (CategoryProps & { value?: never; max?: never; min?: never });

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

/**
 * A label of the y axis, centred on its value's height (`value`), or a horizontal plot's
 * category beside its band (`index`): two lines at most, cut with an ellipsis, so the point's
 * tooltip has the whole of it.
 */
export function ChartAxisYTick({
  value,
  max,
  min,
  index,
  count,
  className,
  style,
  ...props
}: ComponentProps<'span'> & TickProps) {
  if (index !== undefined) {
    return (
      <span
        data-slot="chart-axis-y-tick"
        className={cn(styles.axisYCategory(), className)}
        style={{ ...categoryVars(index, count), top: CATEGORY_MIDDLE, ...style }}
        {...props}
      />
    );
  }

  return (
    <span
      data-slot="chart-axis-y-tick"
      className={cn(styles.axisYTick(), className)}
      style={{ ...valueVars(value ?? 0, max, min), bottom: VALUE_AT, ...style }}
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

/**
 * A category's label, under its point (`index`). With `count`, where they don't all fit,
 * every second, third… shows (worked out here, so it takes the number itself); its place is
 * the plot's. Under a horizontal plot, a value's label (`value`), centred on its line.
 */
export function ChartAxisXTick({
  index,
  count,
  value,
  max,
  min,
  className,
  style,
  ...props
}: ComponentProps<'span'> & TickProps) {
  if (index === undefined) {
    return (
      <span
        data-slot="chart-axis-x-tick"
        className={cn(styles.axisXTick(), className)}
        style={{ ...valueVars(value ?? 0, max, min), insetInlineStart: VALUE_AT, ...style }}
        {...props}
      />
    );
  }

  return (
    <span
      data-slot="chart-axis-x-tick"
      className={cn(
        styles.axisXTick(),
        ...(count === undefined ? [] : categoryLabelClasses(index, count)),
        className,
      )}
      style={{ ...categoryVars(index, count), insetInlineStart: CATEGORY_MIDDLE, ...style }}
      {...props}
    />
  );
}

/** The value lines across the plot, behind the marks: across a vertical plot, down a horizontal one. */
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
      style={{ ...valueAtVars(value, max, min), ...style }}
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
