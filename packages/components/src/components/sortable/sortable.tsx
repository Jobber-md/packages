'use client';

import { usePart, usePrimitive } from '@ui-sdk/react/primitive';
import type { PartProps } from '@ui-sdk/react/primitive';
import { GripVerticalIcon } from 'lucide-react';
import { createContext, use, useId } from 'react';

import { mergeClass } from '#/utils/cn.js';

import { sortable } from './sortable.core.js';
import type { SortableOptions, SortablePartProps } from './sortable.core.js';
import { sortableStyles } from './sortable.styles.js';

const styles = sortableStyles();

/* The id of the keys' hint the root keeps, which each handle is described by. */
const HintContext = createContext<string | undefined>(undefined);

export interface SortableProps extends SortableOptions, Omit<PartProps<'div'>, 'defaultValue'> {
  /**
   * How to move an item with the keys, which a screen reader hears on each handle: English by
   * default ("Press Space to pick up…"), the app's own in another language.
   */
  hint?: string | undefined;
}

/**
 * The groups: give it the order, and take the new one in `onValueChange`.
 *
 * Groups of items put in order by dragging or with the keys; sortable.core.ts says how.
 *
 * ```tsx
 * const [draft, setDraft] = useState<SortableValue | null>(null);
 *
 * <Sortable value={lists} onValueChange={setLists} onDraftChange={setDraft} label={titleOf}>
 *   {Object.entries(draft ?? lists).map(([group, keys]) => (
 *     <SortableGroup key={group} value={group}>
 *       {keys.map((key) => (
 *         <SortableItem key={key} value={key} render={<li />}>
 *           <SortableHandle value={key} />
 *           …
 *         </SortableItem>
 *       ))}
 *     </SortableGroup>
 *   ))}
 * </Sortable>
 * ```
 *
 * The item carries `data-moving` while it's picked up and `data-dragging` while a pointer
 * drags it, and shows both (an outline, a faint place-holder); the copy that follows the
 * pointer, `data-drag-preview`, is raised. A `controller` (`createSortableController`) moves an
 * item from code: `move(key, group, index)`, as an agent does.
 */
export function Sortable({
  value,
  defaultValue,
  onValueChange,
  onDraftChange,
  disabled,
  label,
  groupLabel,
  message,
  controller,
  hint = 'Press Space to pick it up, the arrows to move it, Space to put it down, Escape to put it back.',
  children,
  ...props
}: SortableProps) {
  const hintId = useId();
  const handle = usePrimitive(sortable, {
    value,
    defaultValue,
    onValueChange,
    onDraftChange,
    disabled,
    label,
    groupLabel,
    message,
    controller,
  });

  const root = usePart(handle, 'root', {}, { ...props, children }, 'div');

  return (
    <HintContext value={hintId}>
      {/* Hidden and still read as each handle's description; beside the root, whatever it renders. */}
      <span id={hintId} hidden>
        {hint}
      </span>
      {root}
    </HintContext>
  );
}

/** A group: where its items are, so a drag finds it, an empty one too. */
export function SortableGroup({
  value,
  ...props
}: SortablePartProps & Omit<PartProps<'div'>, 'value'>) {
  return usePart(sortable, 'group', { value }, props, 'div');
}

/** An item: put its handle inside. It shows when it's picked up or dragged. */
export function SortableItem({
  value,
  className,
  ...props
}: SortablePartProps & Omit<PartProps<'div'>, 'value'>) {
  return usePart(
    sortable,
    'item',
    { value },
    { ...props, className: mergeClass(styles.item(), className) },
    'div',
  );
}

/**
 * What moves its item, by the item's key: a button with a grip unless given children, named
 * "Move" unless named (better the item's own: "Move: Greeting the caller"), and described by
 * the root's `hint`.
 */
export function SortableHandle({
  value,
  className,
  children,
  'aria-label': name = 'Move',
  ...props
}: SortablePartProps & Omit<PartProps<'button'>, 'value'>) {
  const hint = use(HintContext);

  return usePart(
    sortable,
    'handle',
    { value },
    {
      'aria-describedby': hint,
      ...props,
      'aria-label': name,
      className: mergeClass(styles.handle(), className),
      children: children ?? <GripVerticalIcon aria-hidden />,
    },
    'button',
  );
}
