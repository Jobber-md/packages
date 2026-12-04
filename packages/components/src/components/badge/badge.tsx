import { mergeProps, renderElement } from '@ui-sdk/react/primitive';
import type { PartProps } from '@ui-sdk/react/primitive';

import type { Loose } from '#/sdk/loose.js';
import { mergeClass } from '#/utils/cn.js';
import type { VariantProps } from '#/utils/tv.js';

import { badgeStyles } from './badge.styles.js';

export interface BadgeProps extends Loose<PartProps<'span'>>, VariantProps<typeof badgeStyles> {}

/** No hooks: renders on the server too. `render={<Link … />}` makes it a link. */
export function Badge({ tone, appearance, size, className, render, ...props }: BadgeProps) {
  return renderElement(
    'span',
    mergeProps({ 'data-slot': 'badge' }, props, {
      className: mergeClass(badgeStyles({ tone, appearance, size }), className),
    }),
    render,
  );
}
