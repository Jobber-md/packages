import type { ComponentProps } from 'react';

import { repeat } from '@jobber-space/utils/arrays';

import { withLook } from '#/sdk/look.js';
import type { Look } from '#/variants/variant-of.js';

import { Skeleton } from './skeleton.js';

export interface TextSkeletonProps extends ComponentProps<'div'>, Look<'text-skeleton'> {
  /** How many lines; the last one is shorter, like a paragraph's. Default 1. */
  lines?: number;
}

/** Lines of text while they load, as tall as text of that `size`; set the width with className. */
export function TextSkeleton({ lines = 1, ...props }: TextSkeletonProps) {
  return (
    <div data-slot="text-skeleton" aria-hidden {...withLook('text-skeleton', props)}>
      {repeat(lines, (index) => (
        <div key={index} data-slot="text-skeleton-line">
          <Skeleton />
        </div>
      ))}
    </div>
  );
}
