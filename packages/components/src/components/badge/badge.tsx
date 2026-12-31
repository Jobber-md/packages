import { renderElement } from '@ui-sdk/react/primitive';
import type { PartProps } from '@ui-sdk/react/primitive';

import { withLook } from '#/sdk/look.js';
import type { Loose } from '#/sdk/loose.js';
import type { Look } from '#/variants/variant-of.js';

export interface BadgeProps extends Loose<PartProps<'span'>>, Look<'badge'> {}

/**
 * A count or a word in a tone. No hooks: renders on the server too. `render={<Link … />}` makes
 * it a link. Its look is the app's CSS, by `data-variant`, `data-tone` and `data-size`: a
 * `className` of the app's sits above it.
 */
export function Badge({ render, ...props }: BadgeProps) {
  return renderElement('span', { ...withLook('badge', props), 'data-slot': 'badge' }, render);
}
