import type { ComponentProps } from 'react';

import { withLook } from '#/sdk/look.js';
import type { Look } from '#/variants/variant-of.js';

import {
  CATEGORY_MIDDLE,
  categoryLabelWidths,
  categoryVars,
  plotVars,
  VALUE_AT,
  valueAtVars,
  valueVars,
} from './chart-scale.js';
/**
 * Keeps its own `data-slot` when another part renders it (`<Card render={<Chart />}>`).
 *
 * The frame around a chart: a title and description, the chart itself and a legend, and
 * the plot a line chart draws on. Server-renderable: no state, and every mark is placed in
 * percent of the plot (chart-scale.ts), so nothing is measured. The points a person can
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
export function Chart(props: ComponentProps<'figure'> & Look<'chart-root'>) {
  return <figure {...withLook('chart-root', props)} data-slot="chart-root" />;
}

export function ChartHeader(props: ComponentProps<'figcaption'>) {
  return <figcaption data-slot="chart-header" {...props} />;
}

export function ChartTitle(props: ComponentProps<'span'>) {
  return <span data-slot="chart-title" {...props} />;
}

export function ChartDescription(props: ComponentProps<'span'>) {
  return <span data-slot="chart-description" {...props} />;
}

export function ChartLegend(props: ComponentProps<'ul'>) {
  return <ul data-slot="chart-legend" {...props} />;
}

export function ChartLegendItem(props: ComponentProps<'li'>) {
  return <li data-slot="chart-legend-item" {...props} />;
}

/** The colour of a series: its `color` is the same paint the mark uses (`chartSeriesColor(index)` or a role). */
export function ChartLegendSwatch({
  color,
  style,
  ...props
}: ComponentProps<'span'> & { color: string }) {
  return (
    <span
      data-slot="chart-legend-swatch"
      aria-hidden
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
 * `--chart-min`, `--chart-count`), its orientation as `data-orientation`. How wide the
 * y axis's labels are is the app's CSS's.
 */
export function ChartPlot({
  max,
  min,
  count,
  orientation = 'vertical',
  style,
  ...props
}: ChartPlotProps) {
  return (
    <div
      data-slot="chart-plot"
      data-orientation={orientation}
      style={{ ...plotVars(max, min, count), ...style }}
      {...props}
    />
  );
}

/** Where the marks are drawn: their positions are percent of this box. */
export function ChartPlotArea(props: ComponentProps<'div'>) {
  return <div data-slot="chart-plot-area" {...props} />;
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
export function ChartAxisY(props: ComponentProps<'div'>) {
  return <div data-slot="chart-axis-y" aria-hidden {...props} />;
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
  style,
  ...props
}: ComponentProps<'span'> & TickProps) {
  if (index !== undefined) {
    return (
      <span
        data-slot="chart-axis-y-tick"
        data-category=""
        style={{ ...categoryVars(index, count), top: CATEGORY_MIDDLE, ...style }}
        {...props}
      />
    );
  }

  return (
    <span
      data-slot="chart-axis-y-tick"
      style={{ ...valueVars(value ?? 0, max, min), bottom: VALUE_AT, ...style }}
      {...props}
    />
  );
}

/** The x axis's labels, under the plot. Visual only: each point's trigger has the name. */
export function ChartAxisX(props: ComponentProps<'div'>) {
  return <div data-slot="chart-axis-x" aria-hidden {...props} />;
}

/**
 * A category's label, under its point (`index`). With `count`, where they don't all fit,
 * every second, third… shows (worked out here, so it takes the number itself, and written as
 * the plot widths it shows at, `data-show`); its place is the plot's. Under a horizontal
 * plot, a value's label (`value`), centred on its line.
 */
export function ChartAxisXTick({
  index,
  count,
  value,
  max,
  min,
  style,
  ...props
}: ComponentProps<'span'> & TickProps) {
  if (index === undefined) {
    return (
      <span
        data-slot="chart-axis-x-tick"
        style={{ ...valueVars(value ?? 0, max, min), insetInlineStart: VALUE_AT, ...style }}
        {...props}
      />
    );
  }

  return (
    <span
      data-slot="chart-axis-x-tick"
      data-show={count === undefined ? undefined : categoryLabelWidths(index, count)}
      style={{ ...categoryVars(index, count), insetInlineStart: CATEGORY_MIDDLE, ...style }}
      {...props}
    />
  );
}

/** The value lines across the plot, behind the marks: across a vertical plot, down a horizontal one. */
export function ChartGrid(props: ComponentProps<'div'>) {
  return <div data-slot="chart-grid" aria-hidden {...props} />;
}

export function ChartGridLine({
  value,
  max,
  min,
  style,
  ...props
}: ComponentProps<'div'> & ValueProps) {
  return (
    <div
      data-slot="chart-grid-line"
      style={{ ...valueAtVars(value, max, min), ...style }}
      {...props}
    />
  );
}

/*
 * What a point's tooltip shows (inside ChartPointTooltip): a title for the point
 * ("Date: Oct 18") and a list of named values with their series' colour.
 */

export function ChartTooltipTitle(props: ComponentProps<'p'>) {
  return <p data-slot="chart-tooltip-title" {...props} />;
}

/** A longer text under the title, such as a question's wording; three lines at most. */
export function ChartTooltipDescription(props: ComponentProps<'p'>) {
  return <p data-slot="chart-tooltip-description" {...props} />;
}

export function ChartTooltipList(props: ComponentProps<'dl'>) {
  return <dl data-slot="chart-tooltip-list" {...props} />;
}

export function ChartTooltipItem(props: ComponentProps<'div'>) {
  return <div data-slot="chart-tooltip-item" {...props} />;
}

/** The series' colour, the same paint as its mark and legend swatch. */
export function ChartTooltipSwatch({
  color,
  style,
  ...props
}: ComponentProps<'span'> & { color: string }) {
  return (
    <span
      data-slot="chart-tooltip-swatch"
      aria-hidden
      style={{ backgroundColor: color, ...style }}
      {...props}
    />
  );
}

export function ChartTooltipLabel(props: ComponentProps<'dt'>) {
  return <dt data-slot="chart-tooltip-label" {...props} />;
}

export function ChartTooltipValue(props: ComponentProps<'dd'>) {
  return <dd data-slot="chart-tooltip-value" {...props} />;
}
