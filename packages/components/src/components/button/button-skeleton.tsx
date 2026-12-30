import type { ComponentProps } from 'react';

import { Skeleton } from '#/components/skeleton/skeleton.js';
import type { Given } from '#/sdk/loose.js';

import type { ButtonSize } from './button-variants.js';

export interface ButtonSkeletonProps extends ComponentProps<'div'> {
  /** A button's height, by its `size`. */
  size?: Given<ButtonSize>;
  /** An icon button's place: a square as tall as the button. */
  square?: boolean | undefined;
}

/**
 * A button's place while it loads: the same height and corners per `size`; set the width with
 * className, or `square` for an icon button's. Its look is CSS (skeleton.css and button.css).
 */
export function ButtonSkeleton({ size, square = false, ...props }: ButtonSkeletonProps) {
  return (
    <Skeleton
      data-slot="button-skeleton"
      data-size={size}
      {...(square && { 'data-square': '' })}
      {...props}
    />
  );
}
