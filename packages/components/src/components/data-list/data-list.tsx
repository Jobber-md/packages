import type { ComponentProps } from 'react';

import { cn } from '#/utils/cn.js';
import type { VariantProps } from '#/utils/tv.js';

import { dataListStyles } from './data-list.styles.js';

const styles = dataListStyles();

export interface DataListProps extends ComponentProps<'dl'>, VariantProps<typeof dataListStyles> {}

/**
 * Labelled values as a `<dl>`, each pair an item. No hooks, so server components render it:
 *
 * ```tsx
 * <DataList size="lg">
 *   <DataListItem>
 *     <DataListItemLabel>{t('department')}</DataListItemLabel>
 *     <DataListItemValue>{department}</DataListItemValue>
 *   </DataListItem>
 * </DataList>
 *
 * <DataList orientation="horizontal">…</DataList>  // the label beside its value
 * ```
 *
 * Orientation and size are set on the root only; the items, labels and values follow it.
 */
export function DataList({
  orientation = 'vertical',
  size = 'md',
  className,
  ...props
}: DataListProps) {
  return (
    <dl
      data-slot="data-list"
      data-orientation={orientation}
      data-size={size}
      className={cn(styles.root({ orientation, size }), className)}
      {...props}
    />
  );
}

/** One label and its value. */
export function DataListItem({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="data-list-item" className={cn(styles.item(), className)} {...props} />;
}

export function DataListItemLabel({ className, ...props }: ComponentProps<'dt'>) {
  return (
    <dt data-slot="data-list-item-label" className={cn(styles.label(), className)} {...props} />
  );
}

export function DataListItemValue({ className, ...props }: ComponentProps<'dd'>) {
  return (
    <dd data-slot="data-list-item-value" className={cn(styles.value(), className)} {...props} />
  );
}
