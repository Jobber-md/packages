import type { ComponentProps } from 'react';

import type { Given } from '#/sdk/loose.js';

import type { SkeletonVariant } from './skeleton-variants.js';

/**
 * A placeholder block while content loads; size it like the content it stands in
 * for (`h-5 w-32`, `h-control-md`). Hidden from assistive technology: mark the
 * loading region itself with aria-busy. No hooks, so server components render it.
 * Its look is CSS (skeleton.css), by `data-variant`.
 */
export function Skeleton({
  variant,
  ...props
}: ComponentProps<'div'> & {
  /** Where it stands: the page without one, or the brand's strip (`brand`). */
  variant?: Given<SkeletonVariant>;
}) {
  return <div data-slot="skeleton" data-variant={variant} aria-hidden {...props} />;
}
