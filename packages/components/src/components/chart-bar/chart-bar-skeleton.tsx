import type { ComponentProps } from 'react';

import { repeat } from '@jobber-space/utils/arrays';

import { Skeleton } from '#/components/skeleton/skeleton.js';
import { TextSkeleton } from '#/components/skeleton/text-skeleton.js';

export interface ChartBarsSkeletonProps extends ComponentProps<'div'> {
  /** How many bars the list will have, or at most. */
  rows: number;
}

/**
 * ChartBars while they load: the same rows, a line of text and a track each. Its look is CSS
 * (chart-bar.css), the names' lengths by turns.
 */
export function ChartBarsSkeleton({ rows, ...props }: ChartBarsSkeletonProps) {
  return (
    <div data-slot="chart-bars-skeleton" aria-hidden {...props}>
      {repeat(rows, (index) => (
        <div key={index} data-slot="chart-bars-skeleton-item">
          <div data-slot="chart-bars-skeleton-header">
            <TextSkeleton size="sm" />
            <TextSkeleton size="sm" />
          </div>
          <Skeleton />
        </div>
      ))}
    </div>
  );
}
