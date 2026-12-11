import type { ComponentProps } from 'react';

import { Skeleton } from '#/components/skeleton/skeleton.js';

import type { ButtonSize } from './button-variants.js';

export interface ButtonSkeletonProps extends ComponentProps<'div'> {
  /** A button's height: md by default. */
  size?: ButtonSize | undefined;
}

/**
 * A button's place while it loads: the same height and corners per `size`; set the width with
 * className. Its look is CSS (skeleton.css and button.css).
 */
export function ButtonSkeleton({ size = 'md', ...props }: ButtonSkeletonProps) {
  return <Skeleton data-slot="button-skeleton" data-size={size} {...props} />;
}
