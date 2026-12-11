import type { ComponentProps } from 'react';

import { Skeleton } from '#/components/skeleton/skeleton.js';

import type { CalendarSize } from './calendar-variants.js';

export interface CalendarSkeletonProps extends ComponentProps<'div'> {
  /** The calendar's day cell, md by default: the skeleton is a month at that size. */
  size?: CalendarSize | undefined;
}

/** A one-month calendar while it loads, at the same `size`. */
export function CalendarSkeleton({ size = 'md', ...props }: CalendarSkeletonProps) {
  return <Skeleton data-slot="calendar-skeleton" data-size={size} {...props} />;
}
