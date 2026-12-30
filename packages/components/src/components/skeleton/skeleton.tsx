import type { ComponentProps } from 'react';

import type { Look } from '#/variants/variant-of.js';

/**
 * A placeholder block while content loads; size it like the content it stands in
 * for (`h-5 w-32`, `h-control-md`). Hidden from assistive technology: mark the
 * loading region itself with aria-busy. No hooks, so server components render it.
 * Its look is the app's CSS, by `data-variant`.
 */
export function Skeleton({
  variant,
  tone,
  size,
  layout,
  ...props
}: ComponentProps<'div'> & Look<'skeleton'>) {
  return (
    <div
      data-slot="skeleton"
      data-variant={variant}
      data-tone={tone}
      data-size={size}
      data-layout={layout}
      aria-hidden
      // Over its own look: a part's skeleton (`button-skeleton`) is this one with that part's size.
      {...props}
    />
  );
}
