'use client';

import * as Headless from '@ui-sdk/react/avatar';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';

import type { AvatarSize } from './avatar-variants.js';

export interface AvatarProps extends Loose<ComponentProps<typeof Headless.Avatar>> {
  /** 32, 36 or 48 px: md by default. */
  size?: AvatarSize | undefined;
}

/**
 * On ui-sdk. The image is a real `img` from the server's markup on, kept out of sight
 * until it loads; the fallback shows meanwhile, or for good without an image. Its look is
 * CSS (avatar.css), by `data-size`.
 */
export function Avatar({ size = 'md', ...props }: AvatarProps) {
  return <Headless.Avatar data-size={size} {...defined(props)} />;
}

export function AvatarImage(props: Loose<ComponentProps<typeof Headless.AvatarImage>>) {
  return <Headless.AvatarImage {...defined(props)} />;
}

export function AvatarFallback(props: Loose<ComponentProps<typeof Headless.AvatarFallback>>) {
  return <Headless.AvatarFallback {...defined(props)} />;
}

/**
 * Avatars in a row, each over the edge of the one before: a node's leaders, a
 * test's reviewers. The avatars are its children, `AvatarGroupCount` last for
 * those not shown; the names belong next to it or in each avatar's preview.
 */
export function AvatarGroup(props: ComponentProps<'div'>) {
  return <div data-slot="avatar-group" {...props} />;
}

/** How many more there are, in a circle of the avatars' size: "+3". */
export function AvatarGroupCount({
  size = 'md',
  ...props
}: ComponentProps<'span'> & {
  /** The avatars' size: md by default. */
  size?: AvatarSize | undefined;
}) {
  return <span data-slot="avatar-group-count" data-size={size} {...props} />;
}
