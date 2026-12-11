import type { ComponentProps } from 'react';

import type { ControlSkeletonSize } from './skeleton-variants.js';
import { Skeleton } from './skeleton.js';

export interface ControlSkeletonProps extends ComponentProps<'div'> {
  /** The control's height: md by default. */
  size?: ControlSkeletonSize | undefined;
}

/** An input, select or combobox while it loads: full width, the control's height per `size`. */
export function ControlSkeleton({ size = 'md', ...props }: ControlSkeletonProps) {
  return <Skeleton data-slot="control-skeleton" data-size={size} {...props} />;
}
