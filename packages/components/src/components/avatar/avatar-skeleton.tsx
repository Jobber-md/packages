import type { ComponentProps } from 'react';

import { Skeleton } from '#/components/skeleton/skeleton.js';
import { cn } from '#/utils/cn.js';
import type { VariantProps } from '#/utils/tv.js';

import { avatarSizeStyles } from './avatar.styles.js';

export interface AvatarSkeletonProps
  extends ComponentProps<'div'>, VariantProps<typeof avatarSizeStyles> {}

/** An avatar's place while it loads: the same circle per `size`. */
export function AvatarSkeleton({ size, className, ...props }: AvatarSkeletonProps) {
  return (
    <Skeleton
      data-slot="avatar-skeleton"
      className={cn(avatarSizeStyles({ size }), className)}
      {...props}
    />
  );
}
