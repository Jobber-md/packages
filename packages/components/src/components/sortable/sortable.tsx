'use client';

import { usePart, usePrimitive } from '@ui-sdk/react/primitive';
import type { PartProps } from '@ui-sdk/react/primitive';

import { mergeClass } from '#/utils/cn.js';

import { sortable } from './sortable.core.js';
import type { SortableOptions, SortablePartProps } from './sortable.core.js';
import { sortableStyles } from './sortable.styles.js';

const styles = sortableStyles();

/*
 * Groups of items put in order by dragging or with the keys; sortable.core.ts says how.
 *
 *   const [draft, setDraft] = useState<SortableValue | null>(null);
 *
 *   <Sortable value={lists} onValueChange={setLists} onDraftChange={setDraft}>
 *     {Object.entries(draft ?? lists).map(([group, keys]) => (
 *       <SortableGroup key={group} value={group}>
 *         {keys.map((key) => (
 *           <SortableItem key={key} value={key} render={<li />}>
 *             <SortableHandle value={key} aria-label="…" aria-describedby="…" />
 *             …
 *           </SortableItem>
 *         ))}
 *       </SortableGroup>
 *     ))}
 *   </Sortable>
 *
 * The item carries `data-moving` while it's picked up and `data-dragging` while a pointer
 * drags it; the copy that follows the pointer, `data-drag-preview`.
 */

export interface SortableProps extends SortableOptions, Omit<PartProps<'div'>, 'defaultValue'> {}

/** The groups: give it the order, and take the new one in `onValueChange`. */
export function Sortable({
  value,
  defaultValue,
  onValueChange,
  onDraftChange,
  disabled,
  label,
  groupLabel,
  message,
  ...props
}: SortableProps) {
  const handle = usePrimitive(sortable, {
    value,
    defaultValue,
    onValueChange,
    onDraftChange,
    disabled,
    label,
    groupLabel,
    message,
  });

  return usePart(handle, 'root', {}, props, 'div');
}

/** A group: where its items are, so a drag finds it, an empty one too. */
export function SortableGroup({
  value,
  ...props
}: SortablePartProps & Omit<PartProps<'div'>, 'value'>) {
  return usePart(sortable, 'group', { value }, props, 'div');
}

/** An item: put its handle inside. */
export function SortableItem({
  value,
  ...props
}: SortablePartProps & Omit<PartProps<'div'>, 'value'>) {
  return usePart(sortable, 'item', { value }, props, 'div');
}

/**
 * What moves its item, by the item's key: a button. Give it an `aria-label` and the keys'
 * hint in `aria-describedby`.
 */
export function SortableHandle({
  value,
  className,
  ...props
}: SortablePartProps & Omit<PartProps<'button'>, 'value'>) {
  return usePart(
    sortable,
    'handle',
    { value },
    { ...props, className: mergeClass(styles.handle(), className) },
    'button',
  );
}
