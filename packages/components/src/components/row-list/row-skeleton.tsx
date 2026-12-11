import type { ComponentProps } from 'react';

import { Skeleton } from '#/components/skeleton/skeleton.js';
import { TextSkeleton } from '#/components/skeleton/text-skeleton.js';

export interface RowSkeletonProps extends ComponentProps<'li'> {
  /** A square at the row's start, as an IconTile `sm` or an Avatar has (`round`). */
  media?: 'tile' | 'round' | undefined;
}

/**
 * A row while it loads, in a RowList of the same `appearance` (`<RowList aria-hidden>`): its
 * media, a title and a line of facts by default, or the placeholders given as children (a
 * BadgeSkeleton at the end). As tall as a row with one line of title and one of facts. Its look
 * is CSS (row-list.css and skeleton.css).
 */
export function RowSkeleton({ media, children, ...props }: RowSkeletonProps) {
  return (
    <li data-slot="row-skeleton" {...props}>
      {media ? <Skeleton data-slot="row-skeleton-media" data-media={media} /> : null}
      {children ?? (
        <div data-slot="row-skeleton-body">
          <TextSkeleton size="sm" className="w-3/5" />
          <TextSkeleton size="xs" className="w-2/5" />
        </div>
      )}
    </li>
  );
}
