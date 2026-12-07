import type { ComponentProps, CSSProperties } from 'react';

import { horizontalPlotHeight } from '#/components/chart/chart.core.js';
import { Skeleton } from '#/components/skeleton/skeleton.js';
import { TextSkeleton } from '#/components/skeleton/text-skeleton.js';
import { cn } from '#/utils/cn.js';
import { repeat } from '#/utils/repeat.js';

import { barChartSkeletonStyles } from './chart-bar.styles.js';

const styles = barChartSkeletonStyles();

export interface BarChartSkeletonProps extends ComponentProps<'div'> {
  /** How many rows (categories) the chart will have, or at most. */
  rows: number;
  /** How many bars a row has: one per series side by side, or one when stacked. */
  bars?: number | undefined;
}

/* Bars of different lengths, so the place reads as a bar chart and not a list. */
const LENGTHS = ['w-4/5', 'w-3/5', 'w-2/5', 'w-1/2', 'w-1/4'] as const;

/**
 * BarChart's plot while it loads, as tall as the chart's for the same rows: a label and a bar
 * per row. The header and legend aren't drawn; a caller with a title renders it beside.
 */
export function BarChartSkeleton({
  rows,
  bars = 1,
  className,
  style,
  ...props
}: BarChartSkeletonProps) {
  return (
    <div
      data-slot="bar-chart-skeleton"
      aria-hidden
      className={cn(styles.root(), className)}
      style={{ '--ui-chart-height': horizontalPlotHeight(rows, bars), ...style } as CSSProperties}
      {...props}
    >
      {repeat(rows, (index) => (
        <div key={index} className={styles.row()}>
          <div className={styles.label()}>
            <TextSkeleton size="sm" className={index % 2 === 0 ? 'w-3/4' : 'w-1/2'} />
          </div>
          <div className={styles.track()}>
            <Skeleton className={cn(styles.bar(), LENGTHS[index % LENGTHS.length])} />
          </div>
        </div>
      ))}
    </div>
  );
}
