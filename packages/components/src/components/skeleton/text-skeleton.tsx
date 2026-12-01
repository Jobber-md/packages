import type { ComponentProps } from 'react';

import { cn } from '#/utils/cn.js';
import { repeat } from '#/utils/repeat.js';
import type { VariantProps } from '#/utils/tv.js';

import { Skeleton } from './skeleton.js';
import { textSkeletonStyles } from './skeleton.styles.js';

export interface TextSkeletonProps
  extends ComponentProps<'div'>, VariantProps<typeof textSkeletonStyles> {
  /** How many lines; the last one is shorter, like a paragraph's. Default 1. */
  lines?: number;
}

/** Lines of text while they load, as tall as text of that `size`; set the width with className. */
export function TextSkeleton({ size, lines = 1, className, ...props }: TextSkeletonProps) {
  const styles = textSkeletonStyles({ size });
  return (
    <div data-slot="text-skeleton" aria-hidden className={cn(styles.root(), className)} {...props}>
      {repeat(lines, (index) => (
        <div key={index} className={styles.line()}>
          <Skeleton className={cn(styles.bar(), lines > 1 && index === lines - 1 && 'w-3/4')} />
        </div>
      ))}
    </div>
  );
}
