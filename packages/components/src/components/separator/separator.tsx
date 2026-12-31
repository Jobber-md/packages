import { renderElement } from '@ui-sdk/react/primitive';
import type { PartProps } from '@ui-sdk/react/primitive';

import { withLook } from '#/sdk/look.js';
import type { Loose } from '#/sdk/loose.js';
import type { Look } from '#/variants/variant-of.js';

export type SeparatorOrientation = 'horizontal' | 'vertical';

type SeparatorState = { orientation: SeparatorOrientation };

export type SeparatorProps = Loose<PartProps<'span', SeparatorState>> &
  Look<'separator'> & {
    /** Which way the line runs: across its container (the default) or down a row. */
    orientation?: SeparatorOrientation | undefined;
    /**
     * Only visual: `role="none"`, so a screen reader skips it. Leave it off where the line divides
     * content a reader should hear as separate.
     */
    decorative?: boolean | undefined;
  };

/**
 * A line announced as a separator, or `decorative` for one that is only visual. No hooks, so a
 * server component renders it and it sends no script: the role and `aria-orientation` are all a
 * screen reader needs, and a separator never takes focus. Its look is the app's CSS, by
 * `data-orientation`.
 *
 * A `<span>`, not a `<div>`: it may stand in a `<p>` or another `<span>`, between two facts of a
 * line, where a `<div>` isn't valid and the browser would move it out, breaking hydration.
 * `render` takes another element.
 */
export function Separator({
  orientation = 'horizontal',
  decorative = false,
  render,
  ...props
}: SeparatorProps) {
  return renderElement(
    'span',
    {
      role: decorative ? 'none' : 'separator',
      'aria-orientation': decorative ? undefined : orientation,
      'data-orientation': orientation,
      'data-slot': 'separator',
      ...withLook('separator', props),
    },
    render,
    { orientation },
  );
}
