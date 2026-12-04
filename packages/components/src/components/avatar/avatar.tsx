'use client';

import * as Sdk from '@ui-sdk/react/avatar';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { cn, mergeClass } from '#/utils/cn.js';
import type { VariantProps } from '#/utils/tv.js';

import { avatarStyles } from './avatar.styles.js';

const styles = avatarStyles();

export interface AvatarProps
  extends Loose<ComponentProps<typeof Sdk.Avatar>>, VariantProps<typeof avatarStyles> {}

/**
 * On ui-sdk. The image is a real `img` from the server's markup on, kept out of sight
 * until it loads; the fallback shows meanwhile, or for good without an image.
 */
export function Avatar({ size, className, ...props }: AvatarProps) {
  return (
    <Sdk.Avatar className={mergeClass(styles.root({ size }), className)} {...defined(props)} />
  );
}

export function AvatarImage({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.AvatarImage>>) {
  return <Sdk.AvatarImage className={mergeClass(styles.image(), className)} {...defined(props)} />;
}

export function AvatarFallback({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.AvatarFallback>>) {
  return (
    <Sdk.AvatarFallback className={mergeClass(styles.fallback(), className)} {...defined(props)} />
  );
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
  return (
    <span
      data-slot="avatar-group-count"
      className={cn(styles.root({ size }), styles.count({ size }), className)}
      {...props}
    />
  );
}
