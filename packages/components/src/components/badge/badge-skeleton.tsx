import type { ComponentProps } from 'react';

import { Skeleton } from '#/components/skeleton/skeleton.js';
import { cn } from '#/utils/cn.js';
import type { VariantProps } from '#/utils/tv.js';

import { badgeSizeStyles } from './badge.styles.js';

export interface BadgeSkeletonProps
  extends ComponentProps<'div'>, VariantProps<typeof badgeSizeStyles> {}

/** A badge's place while it loads: the same height per `size`; set the width with className. */
export function BadgeSkeleton({ size, className, ...props }: BadgeSkeletonProps) {
  return (
    <Skeleton
      data-slot="badge-skeleton"
      className={cn(badgeSizeStyles({ size }), 'w-12', className)}
      {...props}
    />
  );
}
