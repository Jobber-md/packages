import type { ComponentProps } from 'react';

import { Skeleton } from '#/components/skeleton/skeleton.js';
import { cn } from '#/utils/cn.js';
import type { VariantProps } from '#/utils/tv.js';

import { iconButtonSizeStyles } from './icon-button.styles.js';

export interface IconButtonSkeletonProps
  extends ComponentProps<'div'>, VariantProps<typeof iconButtonSizeStyles> {}

/** An icon button's place while it loads: the same square per `size`. */
export function IconButtonSkeleton({
  size,
  rounded,
  className,
  ...props
}: IconButtonSkeletonProps) {
  return (
    <Skeleton
      data-slot="icon-button-skeleton"
      className={cn(iconButtonSizeStyles({ size, rounded }), className)}
      {...props}
    />
  );
}
