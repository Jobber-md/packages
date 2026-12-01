import type { ComponentProps } from 'react';

import { Skeleton } from '#/components/skeleton/skeleton.js';
import { cn } from '#/utils/cn.js';
import type { VariantProps } from '#/utils/tv.js';

import { calendarSkeletonStyles } from './calendar.styles.js';

export interface CalendarSkeletonProps
  extends ComponentProps<'div'>, VariantProps<typeof calendarSkeletonStyles> {}

/** A one-month calendar while it loads, at the same `size`. */
export function CalendarSkeleton({ size, className, ...props }: CalendarSkeletonProps) {
  return (
    <Skeleton
      data-slot="calendar-skeleton"
      className={cn(calendarSkeletonStyles({ size }), className)}
      {...props}
    />
  );
}
