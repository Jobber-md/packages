'use client';

import * as Headless from '@ui-sdk/react/popover';
import { XIcon } from 'lucide-react';
import type { ComponentProps } from 'react';

import { Button } from '#/components/button/button.js';
import type { ButtonProps } from '#/components/button/button.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';

export {
  createPopoverController,
  /**
   * On ui-sdk: the content is the popup itself, placed against its trigger and shown in the
   * browser's top layer, in place, without a portal or a positioner. Each part sets the same
   * `data-slot` as ours would (`popover-trigger`, `popover-content`, …).
   *
   * ```tsx
   * <Popover>
   *   <PopoverTrigger render={<Button variant="outline" tone="neutral" />}>…</PopoverTrigger>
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
 * (side, align, sideOffset) and `className` go to it. Its look is CSS (popover.css), by the
 * slots of ui-sdk's parts, so a `className` of the app's sits above it.
 */
export function PopoverContent({
  sideOffset = 8,
  collisionPadding = 8,
  ...props
}: Loose<ComponentProps<typeof Headless.PopoverContent>>) {
  return (
    <Headless.PopoverContent
      sideOffset={sideOffset}
      collisionPadding={collisionPadding}
      {...defined(props)}
    />
  );
}

export function PopoverTitle(props: Loose<ComponentProps<typeof Headless.PopoverTitle>>) {
  return <Headless.PopoverTitle {...defined(props)} />;
}

export function PopoverDescription(
  props: Loose<ComponentProps<typeof Headless.PopoverDescription>>,
) {
  return <Headless.PopoverDescription {...defined(props)} />;
}

/** The title and description, one block at the popover's top. */
export function PopoverHeader(props: ComponentProps<'div'>) {
  return <div data-slot="popover-header" {...props} />;
}

/** The actions, at the popover's end: the main one last, on the right. */
export function PopoverFooter(props: ComponentProps<'div'>) {
  return <div data-slot="popover-footer" {...props} />;
}

export type PopoverCloseButtonProps = Omit<ButtonProps, 'aria-label' | 'children'> & {
  /** What the × is called for a screen reader: "Close" by default. */
  'aria-label'?: string | undefined;
};

/**
 * The × in the popover's top end corner, which closes it. Write it last in the content: it
 * sits in the corner, and the focus goes to what comes first.
 */
export function PopoverCloseButton({
  'aria-label': label = 'Close',
  ...props
}: PopoverCloseButtonProps) {
  return (
    <Headless.PopoverClose
      data-close-button=""
      render={<Button variant="ghost" tone="neutral" size="sm" {...props} aria-label={label} />}
    >
      <XIcon aria-hidden />
    </Headless.PopoverClose>
  );
}

/**
 * The keys that open the popover, as the person's keyboard shows them (⌘K, Ctrl+K): put it in the
 * trigger that has a `shortcut`, after its text.
 */
export function PopoverShortcut(props: Loose<ComponentProps<typeof Headless.PopoverShortcut>>) {
  return <Headless.PopoverShortcut {...defined(props)} />;
}

/** Points at the trigger from the side the popup landed on: a corner of its surface. */
export function PopoverArrow(props: Loose<ComponentProps<typeof Headless.PopoverArrow>>) {
  return <Headless.PopoverArrow {...defined(props)} />;
}
