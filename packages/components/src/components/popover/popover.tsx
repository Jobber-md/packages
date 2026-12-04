'use client';

import * as Sdk from '@ui-sdk/react/popover';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { mergeClass } from '#/utils/cn.js';

import { popoverStyles } from './popover.styles.js';

const styles = popoverStyles();

export {
  createPopoverController,
  /**
   * On ui-sdk: the content is the popup itself, placed against its trigger and shown in the
   * browser's top layer, in place, without a portal or a positioner. Each part sets the same
   * `data-slot` as ours would (`popover-trigger`, `popover-content`, …).
   *
   * ```tsx
   * <Popover>
   *   <PopoverTrigger className={buttonStyles({ variant: 'outline', tone: 'neutral' })}>…</PopoverTrigger>
   *   <PopoverContent align="end">
   *     <PopoverTitle>…</PopoverTitle>
   *   </PopoverContent>
   * </Popover>
   * ```
   */
  Popover,
  PopoverArrow,
  PopoverClose,
  PopoverTrigger,
} from '@ui-sdk/react/popover';
export type { PopoverController } from '@ui-sdk/react/popover';

/**
 * The popup: 8px off the trigger, 8px clear of the viewport edges. Placement props
 * (side, align, sideOffset) and `className` go to it.
 */
export function PopoverContent({
  className,
  sideOffset = 8,
  collisionPadding = 8,
  ...props
}: Loose<ComponentProps<typeof Sdk.PopoverContent>>) {
  return (
    <Sdk.PopoverContent
      className={mergeClass(styles.content(), className)}
      sideOffset={sideOffset}
      collisionPadding={collisionPadding}
      {...defined(props)}
    />
  );
}

export function PopoverTitle({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.PopoverTitle>>) {
  return <Sdk.PopoverTitle className={mergeClass(styles.title(), className)} {...defined(props)} />;
}

export function PopoverDescription({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.PopoverDescription>>) {
  return (
    <Sdk.PopoverDescription
      className={mergeClass(styles.description(), className)}
      {...defined(props)}
    />
  );
}
