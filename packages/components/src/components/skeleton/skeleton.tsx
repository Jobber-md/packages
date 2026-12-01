import type { ComponentProps } from 'react';

import { cn } from '#/utils/cn.js';

import { skeletonStyles } from './skeleton.styles.js';

/**
 * A placeholder block while content loads; size it like the content it stands in
 * for (`h-5 w-32`, `h-control-md`). Hidden from assistive technology: mark the
 * loading region itself with aria-busy. No hooks, so server components render it.
 */
export function Skeleton({
  surface,
  className,
  ...props
}: ComponentProps<'div'> & {
  /** Where it stands: the page (the default) or the brand's strip. */
  surface?: 'page' | 'brand' | undefined;
}) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden
      className={cn(skeletonStyles({ surface }), className)}
      {...props}
    />
  );
}
