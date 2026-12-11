import type { ComponentProps } from 'react';

import { Skeleton } from '#/components/skeleton/skeleton.js';

export interface IconButtonSkeletonProps extends ComponentProps<'div'> {
  /** The square of an icon button of this size: md by default. */
  size?: 'sm' | 'md' | 'lg' | 'xl' | undefined;
  /** A text button's corners (`md`, the default) or round. */
  rounded?: 'md' | 'full' | undefined;
}

/**
 * An icon button's place while it loads: the same square per `size`. Its look is CSS
 * (skeleton.css and icon-button.css).
 */
export function IconButtonSkeleton({
  size = 'md',
  rounded = 'md',
  ...props
}: IconButtonSkeletonProps) {
  return (
    <Skeleton data-slot="icon-button-skeleton" data-size={size} data-rounded={rounded} {...props} />
  );
}
