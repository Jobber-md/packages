import type { ComponentProps, CSSProperties } from 'react';

import { Skeleton } from '#/components/skeleton/skeleton.js';
import { withLook } from '#/sdk/look.js';
import type { Look } from '#/variants/variant-of.js';

export interface CalendarSkeletonProps extends ComponentProps<'div'>, Look<'calendar'> {
  /** How many months the calendar shows side by side (one under another on a phone): 1 by default. */
  months?: number | undefined;
}

/** A calendar while it loads: its months of six weeks, by the calendar's look. */
export function CalendarSkeleton({ months = 1, style, ...props }: CalendarSkeletonProps) {
  // One month is the CSS's default: the variable only for more, so one month keeps no style.
  const count = months > 1 ? ({ '--ui-calendar-months': months } as CSSProperties) : undefined;

  return (
    <Skeleton
      data-slot="calendar-skeleton"
      style={count ? { ...count, ...style } : style}
      {...withLook('calendar', props)}
    />
  );
}
