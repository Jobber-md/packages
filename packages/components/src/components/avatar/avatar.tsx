import { renderElement } from '@ui-sdk/react/primitive';
import type { PartProps } from '@ui-sdk/react/primitive';
import type { ComponentProps } from 'react';

import type { Given, Loose } from '#/sdk/loose.js';

import type { AvatarSize } from './avatar-variants.js';

export interface AvatarProps extends Loose<PartProps<'span'>> {
  /** 36 px without one, 32 (`sm`) or 48 (`lg`). */
  size?: Given<AvatarSize>;
}

/**
 * A person's photo in a circle, or their initials while it loads or when there is none. No hooks:
 * the root and the fallback are server parts, and only AvatarImage is a client one, for an image
 * that fails. The image lies over the fallback, so one that loads covers it before the page is
 * interactive. Its look is CSS (avatar.css), by `data-size`.
 *
 * ```tsx
 * <Avatar>
 *   <AvatarImage src={photo} alt="" />
 *   <AvatarFallback>AP</AvatarFallback>
 * </Avatar>
 * ```
 */
export function Avatar({ size, render, ...props }: AvatarProps) {
  return renderElement('span', { 'data-size': size, ...props, 'data-slot': 'avatar' }, render);
}

/** What shows under the image: initials, an icon, until the image loads or for good without one. */
export function AvatarFallback({ render, ...props }: Loose<PartProps<'span'>>) {
  return renderElement('span', { ...props, 'data-slot': 'avatar-fallback' }, render);
}

/**
 * Avatars in a row, each over the edge of the one before: a node's leaders, a
 * test's reviewers. The avatars are its children, `AvatarGroupCount` last for
 * those not shown; the names belong next to it or in each avatar's preview.
 */
export function AvatarGroup(props: ComponentProps<'div'>) {
  return <div {...props} data-slot="avatar-group" />;
}

/** How many more there are, in a circle of the avatars' size: "+3". */
export function AvatarGroupCount({
  size,
  ...props
}: ComponentProps<'span'> & {
  /** The avatars' size, as an Avatar's. */
  size?: Given<AvatarSize>;
}) {
  return <span data-size={size} {...props} data-slot="avatar-group-count" />;
}
