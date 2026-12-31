import type { ComponentProps } from 'react';

import { withLook } from '#/sdk/look.js';
import type { Look } from '#/variants/variant-of.js';

export interface DataListProps extends ComponentProps<'dl'>, Look<'data-list'> {}

/**
 * Labelled values as a `<dl>`, each pair an item. No hooks, so server components render it:
 *
 * ```tsx
 * <DataList size="lg">
 *   <DataListItem>
 *     <DataListItemLabel>Department</DataListItemLabel>
 *     <DataListItemValue>{department}</DataListItemValue>
 *   </DataListItem>
 * </DataList>
 *
 * <DataList layout="horizontal">…</DataList>  // the label beside its value
 * ```
 *
 * Orientation and size are set on the root only; the items, labels and values follow it. Its
 * look is the app's CSS, by the root's `data-*`.
 */
export function DataList(props: DataListProps) {
  return <dl data-slot="data-list" {...withLook('data-list', props)} />;
}

/** One label and its value. */
export function DataListItem(props: ComponentProps<'div'>) {
  return <div data-slot="data-list-item" {...props} />;
}

export function DataListItemLabel(props: ComponentProps<'dt'>) {
  return <dt data-slot="data-list-item-label" {...props} />;
}

export function DataListItemValue(props: ComponentProps<'dd'>) {
  return <dd data-slot="data-list-item-value" {...props} />;
}
