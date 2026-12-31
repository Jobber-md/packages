import type { ComponentProps } from 'react';

import { takeLook } from '#/sdk/look.js';
import type { Look } from '#/variants/variant-of.js';

/**
 * A placeholder block while content loads; size it like the content it stands in
 * for (`h-5 w-32`, `h-control-md`). Hidden from assistive technology: mark the
 * loading region itself with aria-busy. No hooks, so server components render it.
 * Its look is the app's CSS, by `data-variant`.
 */
export function Skeleton(props: ComponentProps<'div'> & Look<'skeleton'>) {
  const [look, rest] = takeLook('skeleton', props);

  return (
    <div
      data-slot="skeleton"
      {...look}
      aria-hidden
      // Over its own look: a part's skeleton (`button-skeleton`) is this one with that part's size.
      {...rest}
    />
  );
}
