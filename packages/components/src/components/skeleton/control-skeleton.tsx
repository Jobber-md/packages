import type { ComponentProps } from 'react';

import { withLook } from '#/sdk/look.js';
import type { Look } from '#/variants/variant-of.js';

import { Skeleton } from './skeleton.js';

export interface ControlSkeletonProps extends ComponentProps<'div'>, Look<'control-skeleton'> {}

/** An input, select or combobox while it loads: full width, the control's height per `size`. */
export function ControlSkeleton(props: ControlSkeletonProps) {
  return <Skeleton data-slot="control-skeleton" {...withLook('control-skeleton', props)} />;
}
