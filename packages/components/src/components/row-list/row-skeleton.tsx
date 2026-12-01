import type { ComponentProps } from 'react';

import { Skeleton } from '#/components/skeleton/skeleton.js';
import { TextSkeleton } from '#/components/skeleton/text-skeleton.js';
import { cn } from '#/utils/cn.js';

import { rowListStyles } from './row-list.styles.js';

const styles = rowListStyles();

export interface RowSkeletonProps extends ComponentProps<'li'> {
  /** A square at the row's start, as an IconTile `sm` or an Avatar has (`round`). */
  media?: 'tile' | 'round' | undefined;
}

/**
 * A row while it loads, in a RowList of the same `appearance` (`<RowList aria-hidden>`): its
 * media, a title and a line of facts by default, or the placeholders given as children (a
 * BadgeSkeleton at the end). As tall as a row with one line of title and one of facts.
 */
export function RowSkeleton({ media, className, children, ...props }: RowSkeletonProps) {
  return (
    <li data-slot="row-skeleton" className={cn(styles.row(), className)} {...props}>
      {media ? (
        <Skeleton
          className={cn('size-8 shrink-0', media === 'round' ? 'rounded-full' : 'rounded-md')}
        />
      ) : null}
      {children ?? (
        <div className={styles.body()}>
          <TextSkeleton size="sm" className="w-3/5" />
          <TextSkeleton size="xs" className="w-2/5" />
        </div>
      )}
    </li>
  );
}
