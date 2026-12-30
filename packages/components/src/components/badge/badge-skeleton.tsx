import type { ComponentProps } from 'react';

import { Skeleton } from '#/components/skeleton/skeleton.js';
import type { Given } from '#/sdk/loose.js';

import type { BadgeSize } from './badge.js';

export interface BadgeSkeletonProps extends ComponentProps<'div'> {
  /** A badge's height, by its `size`. */
  size?: Given<BadgeSize>;
}

/**
 * A badge's place while it loads: the same height per `size`; set the width with className. Its
 * look is CSS (skeleton.css and badge.css).
 */
export function BadgeSkeleton({ size, ...props }: BadgeSkeletonProps) {
  return <Skeleton data-slot="badge-skeleton" data-size={size} {...props} />;
}
