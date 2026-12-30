import type { ComponentProps } from 'react';

import { Skeleton } from '#/components/skeleton/skeleton.js';
import type { Look } from '#/variants/variant-of.js';

export interface AvatarSkeletonProps extends ComponentProps<'div'> {
  /** An avatar's circle, by its `size`. */
  size?: Look<'avatar'>['size'];
}

/** An avatar's place while it loads: the same circle per `size`. Its look is the app's CSS. */
export function AvatarSkeleton({ size, ...props }: AvatarSkeletonProps) {
  return <Skeleton data-slot="avatar-skeleton" data-size={size} {...props} />;
}
