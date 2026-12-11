import type { ComponentProps } from 'react';

import type { DataListOrientation, DataListSize } from './data-list-variants.js';

export interface DataListProps extends ComponentProps<'dl'> {
  /** Each label above its value (`vertical`, the default) or beside it (`horizontal`). */
  orientation?: DataListOrientation | undefined;
  /** The type and the gaps: md by default. */
  size?: DataListSize | undefined;
}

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
 * <DataList orientation="horizontal">…</DataList>  // the label beside its value
 * ```
 *
 * Orientation and size are set on the root only; the items, labels and values follow it. Its
 * look is CSS (data-list.css), by the root's `data-*`.
 */
export function DataList({ orientation = 'vertical', size = 'md', ...props }: DataListProps) {
  return <dl data-slot="data-list" data-orientation={orientation} data-size={size} {...props} />;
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
