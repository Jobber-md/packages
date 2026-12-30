'use client';

import * as Headless from '@ui-sdk/react/hover-card';
import type { ComponentProps } from 'react';

import { withLook } from '#/sdk/look.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import type { Look } from '#/variants/variant-of.js';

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
  sideOffset = 8,
  collisionPadding = 8,
  ...props
}: Loose<ComponentProps<typeof Headless.HoverCardContent<Payload>>> & Look<'hover-card-content'>) {
  return (
    <Headless.HoverCardContent<Payload>
      sideOffset={sideOffset}
      collisionPadding={collisionPadding}
      {...defined(withLook(props))}
    />
  );
}

/** Points at the trigger from the side the popup landed on: a corner of its surface. */
export function HoverCardArrow(props: Loose<ComponentProps<typeof Headless.HoverCardArrow>>) {
  return <Headless.HoverCardArrow {...defined(props)} />;
}
