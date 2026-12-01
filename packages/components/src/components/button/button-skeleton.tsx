import type { ComponentProps } from 'react';

import { Skeleton } from '#/components/skeleton/skeleton.js';
import { cn } from '#/utils/cn.js';
import type { VariantProps } from '#/utils/tv.js';

import { buttonSizeStyles } from './button.styles.js';

export interface ButtonSkeletonProps
  extends ComponentProps<'div'>, VariantProps<typeof buttonSizeStyles> {}

/** A button's place while it loads: the same height and corners per `size`; set the width with className. */
export function ButtonSkeleton({ size, className, ...props }: ButtonSkeletonProps) {
  return (
    <Skeleton
      data-slot="button-skeleton"
      className={cn(buttonSizeStyles({ size }), 'w-24', className)}
      {...props}
    />
  );
}
