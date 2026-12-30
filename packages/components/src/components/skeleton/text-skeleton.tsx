import type { ComponentProps } from 'react';

import { repeat } from '@jobber-space/utils/arrays';

import type { Given } from '#/sdk/loose.js';

import type { TextSkeletonSize } from './skeleton-variants.js';
import { Skeleton } from './skeleton.js';

export interface TextSkeletonProps extends ComponentProps<'div'> {
  /** As tall as text of this size: sm (text-md's 20 px line) by default. */
  size?: Given<TextSkeletonSize>;
  /** How many lines; the last one is shorter, like a paragraph's. Default 1. */
  lines?: number;
}

/** Lines of text while they load, as tall as text of that `size`; set the width with className. */
export function TextSkeleton({ size, lines = 1, ...props }: TextSkeletonProps) {
  return (
    <div data-slot="text-skeleton" data-size={size} aria-hidden {...props}>
      {repeat(lines, (index) => (
        <div key={index} data-slot="text-skeleton-line">
          <Skeleton />
        </div>
      ))}
    </div>
  );
}
