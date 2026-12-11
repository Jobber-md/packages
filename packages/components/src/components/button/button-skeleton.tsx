import type { ComponentProps } from 'react';

import { Skeleton } from '#/components/skeleton/skeleton.js';

import type { ButtonRounded, ButtonSize } from './button-variants.js';

export interface ButtonSkeletonProps extends ComponentProps<'div'> {
  /** A button's height: md by default. */
  size?: ButtonSize | undefined;
  /** An icon button's place: a square as tall as the button. */
  square?: boolean | undefined;
  /** A text button's corners (`md`, the default) or round. */
  rounded?: ButtonRounded | undefined;
}

/**
 * A button's place while it loads: the same height and corners per `size`; set the width with
 * className, or `square` for an icon button's. Its look is CSS (skeleton.css and button.css).
 */
export function ButtonSkeleton({
  size = 'md',
  square = false,
  rounded = 'md',
  ...props
}: ButtonSkeletonProps) {
  return (
    <Skeleton
      data-slot="button-skeleton"
      data-size={size}
      data-rounded={rounded}
      {...(square && { 'data-square': '' })}
      {...props}
    />
  );
}
