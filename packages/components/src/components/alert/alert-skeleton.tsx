import type { ComponentProps } from 'react';

import { repeat } from '@jobber-space/utils/arrays';

import { Skeleton } from '#/components/skeleton/skeleton.js';

export interface AlertSkeletonProps extends ComponentProps<'div'> {
  /** Reserve the title's line above the text, as AlertTitle puts it. */
  titled?: boolean | undefined;
  /** How many lines the text takes. Default 1. */
  lines?: number | undefined;
}

/**
 * An alert's place while it loads: one block with the alert's padding and corners, as tall as
 * an alert of that many lines (the title's too, if `titled`), so the page doesn't move when the
 * alert comes. Actions beside the text add no height; set the width with className. Its look
 * is CSS (skeleton.css and alert.css).
 *
 * ```tsx
 * <AlertSkeleton titled lines={2} />
 * ```
 */
export function AlertSkeleton({ titled = false, lines = 1, ...props }: AlertSkeletonProps) {
  return (
    <Skeleton data-slot="alert-skeleton" {...props}>
      {titled ? <div data-slot="alert-skeleton-line" /> : null}
      <div data-slot="alert-skeleton-text">
        {repeat(lines, (index) => (
          <div key={index} data-slot="alert-skeleton-line" />
        ))}
      </div>
    </Skeleton>
  );
}
