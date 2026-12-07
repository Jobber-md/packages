'use client';

import * as Sdk from '@ui-sdk/react/popover';
import { XIcon } from 'lucide-react';
import type { ComponentProps } from 'react';

import { IconButton } from '#/components/icon-button/icon-button.js';
import type { IconButtonProps } from '#/components/icon-button/icon-button.js';
import { kbdStyles } from '#/components/kbd/kbd.styles.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { popupArrow, popupArrowBorder } from '#/styles/recipes.js';
import { cn, mergeClass } from '#/utils/cn.js';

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

/** The title and description, one block at the popover's top. */
export function PopoverHeader({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="popover-header" className={cn(styles.header(), className)} {...props} />;
}

/** The actions, at the popover's end: the main one last, on the right. */
export function PopoverFooter({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="popover-footer" className={cn(styles.footer(), className)} {...props} />;
}

export type PopoverCloseButtonProps = Omit<IconButtonProps, 'aria-label' | 'children'> & {
  /** What the × is called for a screen reader: "Close" by default. */
  'aria-label'?: string | undefined;
};

/**
 * The × in the popover's top end corner, which closes it. Write it last in the content: it
 * sits in the corner, and the focus goes to what comes first.
 */
export function PopoverCloseButton({
  'aria-label': label = 'Close',
  className,
  ...props
}: PopoverCloseButtonProps) {
  return (
    <Sdk.PopoverClose
      data-close-button=""
      render={
        <IconButton
          size="sm"
          {...props}
          aria-label={label}
          className={mergeClass(styles.close(), className)}
        />
      }
    >
      <XIcon aria-hidden />
    </Sdk.PopoverClose>
  );
}

/**
 * The keys that open the popover, as the person's keyboard shows them (⌘K, Ctrl+K): put it in the
 * trigger that has a `shortcut`, after its text.
 */
export function PopoverShortcut({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.PopoverShortcut>>) {
  return <Sdk.PopoverShortcut {...defined(props)} className={mergeClass(kbdStyles(), className)} />;
}

/** Points at the trigger from the side the popup landed on: a corner of its surface. */
export function PopoverArrow({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.PopoverArrow>>) {
  return (
    <Sdk.PopoverArrow
      {...defined(props)}
      className={mergeClass(cn(popupArrow, popupArrowBorder), className)}
    />
  );
}
