import type { ComponentProps } from 'react';

import { Skeleton } from '#/components/skeleton/skeleton.js';

export interface BadgeSkeletonProps extends ComponentProps<'div'> {
  /** A badge's height: sm by default. */
  size?: 'sm' | 'md' | undefined;
}

/**
 * A badge's place while it loads: the same height per `size`; set the width with className. Its
 * look is CSS (skeleton.css and badge.css).
 */
export function BadgeSkeleton({ size = 'sm', ...props }: BadgeSkeletonProps) {
  return <Skeleton data-slot="badge-skeleton" data-size={size} {...props} />;
}
