import type { ComponentProps } from 'react';

import {
  CATEGORY_MIDDLE,
  categoryVars,
  LINE_TRANSFORM,
  lineDataPath,
  plotVars,
  VALUE_TOP,
  valueVars,
} from '#/components/chart/chart.core.js';
import { cn } from '#/utils/cn.js';

import { chartLineStyles } from './chart-line.styles.js';

const styles = chartLineStyles();

export interface ChartLineProps extends Omit<ComponentProps<'svg'>, 'color' | 'values'> {
  /** One per category, in order; `null` leaves a gap. */
  values: readonly (number | null)[];
  /** The y axis's range, when not the plot's (ChartPlot's `max` and `min`): 0–100 by default. */
  max?: number | undefined;
  min?: number | undefined;
  /** The series' paint: `chartSeriesColor(index)` or a role, `var(--bg-success)`. */
  color: string;
  /** A dot on each value too (ChartDot): it shows a value alone between two gaps. */
  dots?: boolean | undefined;
}

/**
 * A line chart's marks, inside ChartPlotArea (@jobber-space/components/chart): a line through one value
 * per category, broken where one is missing, and with `dots` a dot on each value.
 * Server-renderable, in percent of the plot: the SVG stretches over it and its stroke doesn't,
 * and the plot's range scales it in CSS. Pictures only: ChartPoints is what a person reaches
 * and a screen reader reads. Mirrored right to left, as the rest of the plot.
 *
 * ```tsx
 * <ChartLine values={[57, 62, null, 48]} color={chartSeriesColor(0)} dots />
 * ```
 */
export function ChartLine({
  values,
  max,
  min,
  color,
  dots = false,
  className,
  style,
  ...props
}: ChartLineProps) {
  return (
    <>
      <svg
        data-slot="chart-line"
        aria-hidden
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className={cn(styles.line(), className)}
        style={{ ...plotVars(max, min), ...style }}
        {...props}
      >
        <path
          className={styles.path()}
          d={lineDataPath(values)}
          stroke={color}
          vectorEffect="non-scaling-stroke"
          // The values to the box: the plot's range, in CSS (chart.core.ts).
          style={{ transform: LINE_TRANSFORM, transformBox: 'view-box', transformOrigin: '0 0' }}
        />
      </svg>
      {dots
        ? values.map((value, index) =>
            value === null ? null : (
              <ChartDot
                // The values are a picture in a fixed order: its place is its key.
                // oxlint-disable-next-line react/no-array-index-key
                key={index}
                index={index}
                count={values.length}
                value={value}
                max={max}
                min={min}
                color={color}
              />
            ),
          )
        : null}
    </>
  );
}

export interface ChartDotProps extends Omit<ComponentProps<'span'>, 'color'> {
  /** Which category, from 0. */
  index: number;
  /** How many categories, when not the plot's (ChartPlot's `count`). */
  count?: number | undefined;
  value: number;
  /** The y axis's range, when not the plot's. */
  max?: number | undefined;
  min?: number | undefined;
  color: string;
}

/** A value's dot on its line: shows a value alone between two gaps too. */
export function ChartDot({
  index,
  count,
  value,
  max,
  min,
  color,
  className,
  style,
  ...props
}: ChartDotProps) {
  return (
    <span
      data-slot="chart-dot"
      aria-hidden
      className={cn(styles.dot(), className)}
      style={{
        ...categoryVars(index, count),
        ...valueVars(value, max, min),
        insetInlineStart: CATEGORY_MIDDLE,
        top: VALUE_TOP,
        backgroundColor: color,
        ...style,
      }}
      {...props}
    />
  );
}
