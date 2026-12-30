'use client';

import * as Headless from '@ui-sdk/react/collapsible';
import type { ComponentProps } from 'react';

import { withClass } from '#/sdk/class-name.js';
import { withLook } from '#/sdk/look.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import type { Look } from '#/variants/variant-of.js';

export { createCollapsibleController } from '@ui-sdk/react/collapsible';
export type { CollapsibleController } from '@ui-sdk/react/collapsible';

/**
 * On ui-sdk: the same three parts. The trigger and the panel carry `data-open` or
 * `data-closed` (a chevron in the trigger turns with `group-data-open:`), the panel
 * animates `--collapsible-panel-height` and leaves the page when closed (`keepMounted`
 * keeps it). `onOpenChange` gets `(open, details)`.
 *
 * ```tsx
 * <Collapsible>
 *   <CollapsibleTrigger>Details <ChevronDownIcon className="group-data-open:rotate-180" /></CollapsibleTrigger>
 *   <CollapsiblePanel>…</CollapsiblePanel>
 * </Collapsible>
 * ```
 *
 * Its look is the app's CSS, by ui-sdk's slots and states.
 */
export function Collapsible(
  props: Loose<ComponentProps<typeof Headless.Collapsible>> & Look<'collapsible'>,
) {
  return <Headless.Collapsible {...defined(withLook(props))} />;
}

export function CollapsibleTrigger({
  className,
  ...props
}: Loose<ComponentProps<typeof Headless.CollapsibleTrigger>>) {
  // `group` is no look but a marker the app's own chevron reads (`group-data-open:rotate-180`,
  // above), so it stays a class beside the app's.
  return (
    <Headless.CollapsibleTrigger className={withClass('group', className)} {...defined(props)} />
  );
}

/** Padding goes on a child: the panel's height is measured. */
export function CollapsiblePanel(props: Loose<ComponentProps<typeof Headless.CollapsiblePanel>>) {
  return <Headless.CollapsiblePanel {...defined(props)} />;
}
