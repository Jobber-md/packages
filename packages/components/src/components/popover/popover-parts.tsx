import { renderElement } from '@ui-sdk/react/primitive';
import type { PartProps } from '@ui-sdk/react/primitive';
import type { ComponentProps } from 'react';

import type { Loose } from '#/sdk/loose.js';

/*
 * The popover's parts without behaviour. No hooks and no context, so no 'use client': a server
 * component renders them and they send no script. What they need from the open popover it gives
 * them in the DOM, by their `data-slot`: PopoverContent an `id` to the title and the description,
 * the placement its side to the arrow.
 */

/**
 * Names the popover. Renders an `h2`. Without an `id` of its own it takes one from the
 * PopoverContent as it opens.
 */
export function PopoverTitle({ render, ...props }: Loose<PartProps<'h2'>>) {
  return renderElement('h2', { 'data-slot': 'popover-title', ...props }, render);
}

/** Describes the popover. Renders a `p`, with an `id` as the PopoverTitle's. */
export function PopoverDescription({ render, ...props }: Loose<PartProps<'p'>>) {
  return renderElement('p', { 'data-slot': 'popover-description', ...props }, render);
}

/** The title and description, one block at the popover's top. */
export function PopoverHeader(props: ComponentProps<'div'>) {
  return <div data-slot="popover-header" {...props} />;
}

/** The actions, at the popover's end: the main one last, on the right. */
export function PopoverFooter(props: ComponentProps<'div'>) {
  return <div data-slot="popover-footer" {...props} />;
}

/** Points at the trigger from the side the popup landed on: a corner of its surface. */
export function PopoverArrow({ render, ...props }: Loose<PartProps<'div'>>) {
  return renderElement(
    'div',
    { 'aria-hidden': true, 'data-slot': 'popover-arrow', ...props },
    render,
  );
}
