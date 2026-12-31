import type { ComponentProps } from 'react';

import { Skeleton } from '#/components/skeleton/skeleton.js';
import { withLook } from '#/sdk/look.js';
import type { Look } from '#/variants/variant-of.js';

export interface ButtonSkeletonProps extends ComponentProps<'div'>, Look<'button'> {
  /** An icon button's place: a square as tall as the button. */
  square?: boolean | undefined;
}

/**
 * A button's place while it loads: it takes the button's look, so an app makes it as tall; set the
 * width with className, or `square` for an icon button's.
 */
export function ButtonSkeleton({ square = false, ...props }: ButtonSkeletonProps) {
  return (
    <Skeleton
      data-slot="button-skeleton"
      {...(square && { 'data-square': '' })}
      {...withLook('button', props)}
    />
  );
}
