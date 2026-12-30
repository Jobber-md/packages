import type { ComponentProps } from 'react';

import { Skeleton } from '#/components/skeleton/skeleton.js';
import type { Given } from '#/sdk/loose.js';

import type { AvatarSize } from './avatar-variants.js';

export interface AvatarSkeletonProps extends ComponentProps<'div'> {
  /** An avatar's circle, by its `size`. */
  size?: Given<AvatarSize>;
}

/** An avatar's place while it loads: the same circle per `size`. Its look is CSS (avatar.css). */
export function AvatarSkeleton({ size, ...props }: AvatarSkeletonProps) {
  return <Skeleton data-slot="avatar-skeleton" data-size={size} {...props} />;
}
