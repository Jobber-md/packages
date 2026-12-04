'use client';

import * as Sdk from '@ui-sdk/react/collapsible';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { mergeClass } from '#/utils/cn.js';

import { collapsibleStyles } from './collapsible.styles.js';

const styles = collapsibleStyles();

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
 */
export function Collapsible({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.Collapsible>>) {
  return <Sdk.Collapsible className={mergeClass(styles.root(), className)} {...defined(props)} />;
}

export function CollapsibleTrigger({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.CollapsibleTrigger>>) {
  return (
    <Sdk.CollapsibleTrigger
      className={mergeClass(styles.trigger(), className)}
      {...defined(props)}
    />
  );
}

/** Padding goes on a child: the panel's height is measured. */
export function CollapsiblePanel({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.CollapsiblePanel>>) {
  return (
    <Sdk.CollapsiblePanel className={mergeClass(styles.panel(), className)} {...defined(props)} />
  );
}
