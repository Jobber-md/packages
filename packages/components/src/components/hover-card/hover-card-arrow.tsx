import { renderElement } from '@ui-sdk/react/primitive';
import type { PartProps } from '@ui-sdk/react/primitive';

import type { Loose } from '#/sdk/loose.js';

/**
 * Points at the trigger from the side the popup landed on: a corner of its surface. No hooks, so
 * a server component renders it: the placement finds it by its `data-slot` and sets its side.
 */
export function HoverCardArrow({ render, ...props }: Loose<PartProps<'div'>>) {
  return renderElement(
    'div',
    { 'aria-hidden': true, 'data-slot': 'hover-card-arrow', ...props },
    render,
  );
}
