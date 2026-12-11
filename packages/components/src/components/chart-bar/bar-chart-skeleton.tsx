import type { ComponentProps, CSSProperties } from 'react';

import { repeat } from '@jobber-space/utils/arrays';

import { horizontalPlotHeight } from '#/components/chart/chart-scale.js';
import { Skeleton } from '#/components/skeleton/skeleton.js';
import { TextSkeleton } from '#/components/skeleton/text-skeleton.js';

export interface BarChartSkeletonProps extends ComponentProps<'div'> {
  /** How many rows (categories) the chart will have, or at most. */
  rows: number;
  /** How many bars a row has: one per series side by side, or one when stacked. */
  bars?: number | undefined;
}

/**
 * BarChart's plot while it loads, as tall as the chart's for the same rows: a label and a bar
 * per row. The header and legend aren't drawn; a caller with a title renders it beside. Its
 * look is CSS (chart-bar.css): the bars' lengths differ by turns, so it reads as a bar chart.
 */
export function BarChartSkeleton({ rows, bars = 1, style, ...props }: BarChartSkeletonProps) {
  return (
    <div
      data-slot="bar-chart-skeleton"
      aria-hidden
      style={{ '--ui-chart-height': horizontalPlotHeight(rows, bars), ...style } as CSSProperties}
      {...props}
    >
      {repeat(rows, (index) => (
        <div key={index} data-slot="bar-chart-skeleton-row">
          <div data-slot="bar-chart-skeleton-label">
            <TextSkeleton size="sm" />
          </div>
          <div data-slot="bar-chart-skeleton-track">
            <Skeleton />
          </div>
        </div>
      ))}
    </div>
  );
}
