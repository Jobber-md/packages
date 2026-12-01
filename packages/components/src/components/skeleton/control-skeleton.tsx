import type { ComponentProps } from 'react';

import { cn } from '#/utils/cn.js';
import type { VariantProps } from '#/utils/tv.js';

import { Skeleton } from './skeleton.js';
import { controlSizeStyles } from './skeleton.styles.js';

export interface ControlSkeletonProps
  extends ComponentProps<'div'>, VariantProps<typeof controlSizeStyles> {}

/** An input, select or combobox while it loads: full width, the control's height per `size`. */
export function ControlSkeleton({ size, className, ...props }: ControlSkeletonProps) {
  return (
    <Skeleton
      data-slot="control-skeleton"
      className={cn(controlSizeStyles({ size }), className)}
      {...props}
    />
  );
}
