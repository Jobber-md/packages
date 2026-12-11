import type { ComponentProps } from 'react';

import type { SkeletonSurface } from './skeleton-variants.js';

/**
 * A placeholder block while content loads; size it like the content it stands in
 * for (`h-5 w-32`, `h-control-md`). Hidden from assistive technology: mark the
 * loading region itself with aria-busy. No hooks, so server components render it.
 * Its look is CSS (skeleton.css), by `data-surface`.
 */
export function Skeleton({
  surface = 'page',
  ...props
}: ComponentProps<'div'> & {
  /** Where it stands: the page (the default) or the brand's strip. */
  surface?: SkeletonSurface | undefined;
}) {
  return <div data-slot="skeleton" data-surface={surface} aria-hidden {...props} />;
}
