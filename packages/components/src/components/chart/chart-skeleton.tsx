import type { ComponentProps } from 'react';

import { Skeleton } from '#/components/skeleton/skeleton.js';

export interface ChartSkeletonProps extends ComponentProps<'div'> {
  height: number;
}

/** A chart's place while it loads, at the chart's height. Its look is CSS (chart.css, skeleton.css). */
export function ChartSkeleton({ height, style, ...props }: ChartSkeletonProps) {
  return <Skeleton data-slot="chart-skeleton" style={{ height, ...style }} {...props} />;
}
