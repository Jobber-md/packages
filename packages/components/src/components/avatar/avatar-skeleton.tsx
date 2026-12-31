import type { ComponentProps } from 'react';

import { Skeleton } from '#/components/skeleton/skeleton.js';
import { withLook } from '#/sdk/look.js';
import type { Look } from '#/variants/variant-of.js';

export interface AvatarSkeletonProps extends ComponentProps<'div'>, Look<'avatar'> {}

/** An avatar's place while it loads: it takes the avatar's look, and its own is the app's CSS. */
export function AvatarSkeleton(props: AvatarSkeletonProps) {
  return <Skeleton data-slot="avatar-skeleton" {...withLook('avatar', props)} />;
}
