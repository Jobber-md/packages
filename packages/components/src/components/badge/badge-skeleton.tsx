import type { ComponentProps } from 'react';

import { Skeleton } from '#/components/skeleton/skeleton.js';
import { withLook } from '#/sdk/look.js';
import type { Look } from '#/variants/variant-of.js';

export interface BadgeSkeletonProps extends ComponentProps<'div'>, Look<'badge'> {}

/**
 * A badge's place while it loads: it takes the badge's look, so an app makes it as tall and as round;
 * set the width with className.
 */
export function BadgeSkeleton(props: BadgeSkeletonProps) {
  return <Skeleton data-slot="badge-skeleton" {...withLook('badge', props)} />;
}
