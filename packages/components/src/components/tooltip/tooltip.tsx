'use client';

import * as Sdk from '@ui-sdk/react/tooltip';
import type { ComponentProps } from 'react';

import { kbdStyles } from '#/components/kbd/kbd.styles.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { popupArrow } from '#/styles/recipes.js';
import { cn, mergeClass } from '#/utils/cn.js';

import { tooltipStyles } from './tooltip.styles.js';

const styles = tooltipStyles();

export {
  createTooltipController,
  /**
   * On ui-sdk: no provider (tooltips group by themselves: once one is open, the next opens at
   * once) and no portal or positioner. The content is the tooltip itself, in place next to its
   * trigger and shown in the browser's top layer. It is in the page from the start, hidden, and
   * names or describes its trigger: give `type="label"` on the Tooltip when the trigger's own
   * name says the same (an IconButton's `aria-label`), or a screen reader hears it twice; a
   * trigger with visible text keeps the default, a description.
   *
   * ```tsx
   * <Tooltip type="label">
   *   <TooltipTrigger render={<IconButton aria-label={label} />}>
   *     <TrashIcon aria-hidden />
   *   </TooltipTrigger>
   *   <TooltipContent>{label}</TooltipContent>
   * </Tooltip>
   * ```
   *
   * An action that can't run now says why in its tooltip: the button stays, disabled and
   * still focusable (`focusableWhenDisabled`, so hover and keyboard focus open the tooltip),
   * and the reason describes it while it is disabled. An icon button keeps its label as the
   * tooltip while it can run. In a menu the reason is the item's `disabledReason` instead.
   *
   * ```tsx
   * <Tooltip type={disabled ? 'description' : 'label'}>
   *   <TooltipTrigger
   *     render={<Button tone="danger" disabled={disabled} focusableWhenDisabled />}
   *     onClick={remove}
   *   >
   *     <Trash2Icon aria-hidden />
   *     Delete
   *   </TooltipTrigger>
   *   {disabled && <TooltipContent>5 people have this role. Give them another one first.</TooltipContent>}
   * </Tooltip>
   * ```
   */
  Tooltip,
  TooltipTrigger,
} from '@ui-sdk/react/tooltip';
export type { TooltipController, TooltipProps } from '@ui-sdk/react/tooltip';

/**
 * The tooltip: 6px off the trigger, 8px clear of the viewport edges. Placement props
 * (side, align, sideOffset) and `className` go to it; its children can be a function of
 * its state, which carries a shared tooltip's `payload`.
 */
export function TooltipContent<Payload = unknown>({
  className,
  sideOffset = 6,
  collisionPadding = 8,
  ...props
}: ComponentProps<typeof Sdk.TooltipContent<Payload>>) {
  return (
    <Sdk.TooltipContent<Payload>
      className={mergeClass(styles.content(), className)}
      sideOffset={sideOffset}
      collisionPadding={collisionPadding}
      {...defined(props)}
    />
  );
}

/**
 * The keys that do what the trigger does, as the person's keyboard shows them (⌘K, Ctrl+K): put it in the
 * trigger that has a `shortcut`, after its text.
 */
export function TooltipShortcut({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.TooltipShortcut>>) {
  return <Sdk.TooltipShortcut {...defined(props)} className={mergeClass(kbdStyles(), className)} />;
}

/** Points at the trigger from the side the popup landed on: a corner of its surface. */
export function TooltipArrow({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.TooltipArrow>>) {
  return <Sdk.TooltipArrow {...defined(props)} className={mergeClass(cn(popupArrow), className)} />;
}
