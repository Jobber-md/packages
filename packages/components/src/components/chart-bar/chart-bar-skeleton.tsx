import type { ComponentProps } from 'react';

import { Skeleton } from '#/components/skeleton/skeleton.js';
import { TextSkeleton } from '#/components/skeleton/text-skeleton.js';
import { cn } from '#/utils/cn.js';
import { repeat } from '#/utils/repeat.js';

import { chartBarStyles } from './chart-bar.styles.js';

const styles = chartBarStyles();

export interface ChartBarsSkeletonProps extends ComponentProps<'div'> {
  /** How many bars the list will have, or at most. */
  rows: number;
}

/** ChartBars while they load: the same rows, a line of text and a track each. */
export function ChartBarsSkeleton({ rows, className, ...props }: ChartBarsSkeletonProps) {
  return (
    <div
      data-slot="chart-bars-skeleton"
      aria-hidden
      className={cn(styles.root(), className)}
      {...props}
    >
      {repeat(rows, (index) => (
        <div key={index} className={styles.item()}>
          <div>
            <TextSkeleton size="sm" className={index % 2 === 0 ? 'w-3/5' : 'w-2/5'} />
            <TextSkeleton size="sm" className={cn(styles.skeletonNote(), 'w-1/3')} />
          </div>
          <Skeleton className={cn(styles.track(), 'rounded-full')} />
        </div>
      ))}
    </div>
  );
}
