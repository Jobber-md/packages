'use client';

import * as Headless from '@ui-sdk/react/separator';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';

/**
 * On ui-sdk: a line announced as a separator, or `decorative` for one that is only visual. Its
 * look is CSS (separator.css), by ui-sdk's `data-orientation`.
 *
 * A `<span>`, not ui-sdk's `<div>`: it may stand in a `<p>` or another `<span>`, between two facts
 * of a line, where a `<div>` isn't valid and the browser would move it out, breaking hydration.
 * `render` takes another element.
 */
export function Separator({
  orientation = 'horizontal',
  render = <span />,
  ...props
}: Loose<ComponentProps<typeof Headless.Separator>>) {
  return <Headless.Separator orientation={orientation} render={render} {...defined(props)} />;
}
