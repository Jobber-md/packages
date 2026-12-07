'use client';

import * as Sdk from '@ui-sdk/react/hover-card';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { popupArrow, popupArrowBorder } from '#/styles/recipes.js';
import { cn, mergeClass } from '#/utils/cn.js';

import { hoverCardStyles } from './hover-card.styles.js';

const styles = hoverCardStyles();

export {
  createHoverCardController,
  /**
   * On ui-sdk (Base UI's preview card): a preview of what a link points to, opened when the
   * pointer rests on the link or focus stays on it. The trigger is the link itself, an `<a>`
   * with an `href`; everything in the card must also be on the page it goes to. The content
   * is the card, in place next to its link and shown in the browser's top layer, without a
   * portal or a positioner.
   *
   * ```tsx
   * <HoverCard>
   *   <HoverCardTrigger href="/people/42">Maria Popescu</HoverCardTrigger>
   *   <HoverCardContent>…</HoverCardContent>
   * </HoverCard>
   * ```
   */
  HoverCard,
  HoverCardTrigger,
} from '@ui-sdk/react/hover-card';
export type { HoverCardController } from '@ui-sdk/react/hover-card';

/**
 * The card: 8px off the link, 8px clear of the viewport edges. Placement props (side,
 * align, sideOffset) and `className` go to it; its children can be a function of its
 * state, which carries a shared card's `payload`.
 */
export function HoverCardContent<Payload = unknown>({
  className,
  sideOffset = 8,
  collisionPadding = 8,
  ...props
}: ComponentProps<typeof Sdk.HoverCardContent<Payload>>) {
  return (
    <Sdk.HoverCardContent<Payload>
      className={mergeClass(styles.content(), className)}
      sideOffset={sideOffset}
      collisionPadding={collisionPadding}
      {...defined(props)}
    />
  );
}

/** Points at the trigger from the side the popup landed on: a corner of its surface. */
export function HoverCardArrow({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.HoverCardArrow>>) {
  return (
    <Sdk.HoverCardArrow
      {...defined(props)}
      className={mergeClass(cn(popupArrow, popupArrowBorder), className)}
    />
  );
}
