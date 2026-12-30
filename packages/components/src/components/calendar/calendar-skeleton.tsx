import type { ComponentProps, CSSProperties } from 'react';

import { Skeleton } from '#/components/skeleton/skeleton.js';
import type { Given } from '#/sdk/loose.js';

import type { CalendarSize } from './calendar-variants.js';

export interface CalendarSkeletonProps extends ComponentProps<'div'> {
  /** The calendar's day cell, md without one: the skeleton is a month at that size. */
  size?: Given<CalendarSize>;
  /** How many months the calendar shows side by side (one under another on a phone): 1 by default. */
  months?: number | undefined;
}

/** A calendar while it loads: its months of six weeks, at the same `size` (calendar.css). */
export function CalendarSkeleton({ size, months = 1, style, ...props }: CalendarSkeletonProps) {
  // One month is the CSS's default: the variable only for more, so one month keeps no style.
  const count = months > 1 ? ({ '--ui-calendar-months': months } as CSSProperties) : undefined;

  return (
    <Skeleton
      data-slot="calendar-skeleton"
      data-size={size}
      style={count ? { ...count, ...style } : style}
      {...props}
    />
  );
}
