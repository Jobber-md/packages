import type { ComponentProps } from 'react';

import { categoryPosition, linePath, valuePosition } from '#/components/chart/chart.core.js';
import { cn } from '#/utils/cn.js';

import { chartLineStyles } from './chart-line.styles.js';

const styles = chartLineStyles();

export interface ChartLineProps extends Omit<ComponentProps<'svg'>, 'color' | 'values'> {
  /** One per category, in order; `null` leaves a gap. */
  values: readonly (number | null)[];
  /** The y axis's range: 0–100 by default. */
  max?: number;
  min?: number;
  /** The series' paint: `chartSeriesColor(index)` or a role, `var(--bg-success)`. */
  color: string;
}

/**
 * A line chart's marks, inside ChartPlotArea (@jobber-space/components/chart): a line through one value
 * per category, broken where one is missing, and a dot on each value. Server-renderable,
 * in percent of the plot: the SVG stretches over it and its stroke doesn't. Pictures
 * only: ChartPoints is what a person reaches and a screen reader reads.
 *
 * ```tsx
 * <ChartLine values={[57, 62, null, 48]} color={chartSeriesColor(0)} />
 * {values → value === null ? null : <ChartDot index={i} count={n} value={value} color={…} />}
 * ```
 */
export function ChartLine({ values, max, min, color, className, ...props }: ChartLineProps) {
  return (
    <svg
      data-slot="chart-line"
      aria-hidden
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className={cn(styles.line(), className)}
      {...props}
    >
      <path
        className={styles.path()}
        d={linePath(values, max, min)}
        stroke={color}
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

export interface ChartDotProps extends Omit<ComponentProps<'span'>, 'color'> {
  /** Which of `count` categories, from 0. */
  index: number;
  count: number;
  value: number;
  max?: number;
  min?: number;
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
        left: `${categoryPosition(index, count)}%`,
        top: `${100 - valuePosition(value, max, min)}%`,
        backgroundColor: color,
        ...style,
      }}
      {...props}
    />
  );
}
