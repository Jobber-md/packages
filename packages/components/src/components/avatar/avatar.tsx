'use client';

import * as Sdk from '@ui-sdk/react/avatar';
import type { ComponentProps } from 'react';

import { cn, mergeClass } from '#/utils/cn.js';
import type { VariantProps } from '#/utils/tv.js';

import { avatarStyles } from './avatar.styles.js';

/*
 * On ui-sdk. The image is a real `img` from the server's markup on, kept out of sight
 * until it loads; the fallback shows meanwhile, or for good without an image.
 */

const styles = avatarStyles();

export interface AvatarProps
  extends ComponentProps<typeof Sdk.Avatar>, VariantProps<typeof avatarStyles> {}

export function Avatar({ size, className, ...props }: AvatarProps) {
  return <Sdk.Avatar className={mergeClass(avatarStyles({ size }).root(), className)} {...props} />;
}

export function AvatarImage({ className, ...props }: ComponentProps<typeof Sdk.AvatarImage>) {
  return <Sdk.AvatarImage className={mergeClass(styles.image(), className)} {...props} />;
}

export function AvatarFallback({ className, ...props }: ComponentProps<typeof Sdk.AvatarFallback>) {
  return <Sdk.AvatarFallback className={mergeClass(styles.fallback(), className)} {...props} />;
}

/**
 * Avatars in a row, each over the edge of the one before: a node's leaders, a
 * test's reviewers. The avatars are its children, `AvatarGroupCount` last for
 * those not shown; the names belong next to it or in each avatar's preview.
 */
export function AvatarGroup({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="avatar-group" className={cn(styles.group(), className)} {...props} />;
}

/** How many more there are, in a circle of the avatars' size: "+3". */
export function AvatarGroupCount({
  size,
  className,
  ...props
}: ComponentProps<'span'> & VariantProps<typeof avatarStyles>) {
  const sized = avatarStyles({ size });

  return (
    <span
      data-slot="avatar-group-count"
      className={cn(sized.root(), sized.count(), className)}
      {...props}
    />
  );
}
