import type { ComponentProps } from 'react';

import { Skeleton } from '#/components/skeleton/skeleton.js';
import { cn } from '#/utils/cn.js';

export interface ChartSkeletonProps extends ComponentProps<'div'> {
  height: number;
}

/** A chart's place while it loads, at the chart's height. */
export function ChartSkeleton({ className, height, style, ...props }: ChartSkeletonProps) {
  return (
    <Skeleton
      data-slot="chart-skeleton"
      className={cn('w-full rounded-lg', className)}
      style={{ height, ...style }}
      {...props}
    />
  );
}
