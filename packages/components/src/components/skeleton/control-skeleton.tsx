import type { ComponentProps } from 'react';

import type { Given } from '#/sdk/loose.js';

import type { ControlSkeletonSize } from './skeleton-variants.js';
import { Skeleton } from './skeleton.js';

export interface ControlSkeletonProps extends ComponentProps<'div'> {
  /** The control's height, as the control's own `size`. */
  size?: Given<ControlSkeletonSize>;
}

/** An input, select or combobox while it loads: full width, the control's height per `size`. */
export function ControlSkeleton({ size, ...props }: ControlSkeletonProps) {
  return <Skeleton data-slot="control-skeleton" data-size={size} {...props} />;
}
