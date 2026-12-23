import {
  createChange,
  createController,
  createTransfer,
  definePrimitive,
  transferMessage,
} from '@ui-sdk/core';
import type {
  ChangeDetails,
  PrimitiveContext,
  TransferDraft,
  TransferLists,
  TransferMessage,
  TransferReason,
} from '@ui-sdk/core';

/** Every group's item keys, in order, by the group's key; a key is unique across them. */
export type SortableValue = TransferLists;

/** What a screen reader hears about, for `message`: a pick-up, a step, a drop, a put-back. */
export type SortableMessage = TransferMessage;

/** Why the order changed: a drag, the keys, or a call from code. */
export type SortableReason = TransferReason;

/** What a page or an agent can do with the lists: move an item, as the keys do. */
export interface SortableController {
  /** Puts the item `key` at `index` in `group`; false when it can't go there. */
  move: (key: string, group: string, index: number) => boolean;
}

/** A handle for Sortable's `controller`: create it once, outside a render. */
export function createSortableController() {
  return createController<SortableController>();
}

export interface SortableOptions {
  value?: SortableValue | undefined;
  defaultValue?: SortableValue | undefined;
  /** Once an item is put down somewhere new. */
  onValueChange?:
    | ((value: SortableValue, details: ChangeDetails<SortableReason>) => void)
    | undefined;
  /** The order as it shows while an item moves, to render; `null` once it's down or back. */
  onDraftChange?: ((draft: SortableValue | null) => void) | undefined;
  /** Nothing moves: a read-only view. */
  disabled?: boolean | undefined;
  /** What an item is called to a screen reader; its text by default. */
  label?: ((key: string) => string | undefined) | undefined;
  /** What a group is called to a screen reader; its key by default. */
  groupLabel?: ((group: string) => string | undefined) | undefined;
  /** What a screen reader hears at each step; ui-sdk's English by default. */
  message?: ((message: SortableMessage) => string) | undefined;
  /** Moves an item from code (`createSortableController`), as an agent does through the bridge. */
  controller?: SortableController | undefined;
}

/** A group, or an item, or its handle (its item's key): its key, unique. */
export interface SortablePartProps {
  value: string;
}

function initialState(options: SortableOptions) {
  return {
    value: options.value ?? options.defaultValue ?? {},
    /** The item on the move, and where everything shows meanwhile. */
    moving: null as TransferDraft | null,
  };
}

type SortableState = ReturnType<typeof initialState>;

function createApi(context: PrimitiveContext<SortableOptions, SortableState, string>) {
  const change = createChange(context);

  const transfer = createTransfer<SortableState>(context, {
    key: 'value',
    draft: 'moving',
    set: (value, details) => change('value', value, details),
    disabled: () => context.options().disabled ?? false,
    label: (key) => context.options().label?.(key),
    listLabel: (group) => context.options().groupLabel?.(group),
    message: (message) => (context.options().message ?? transferMessage)(message),
  });

  let shown = context.store.get().moving?.lists ?? null;

  context.onDestroy(
    context.store.subscribe(() => {
      const lists = context.store.get().moving?.lists ?? null;

      if (lists !== shown) {
        shown = lists;
        context.options().onDraftChange?.(lists);
      }
    }),
  );

  return {
    transfer,
    move: (key: string, group: string, index: number) => transfer.move(key, group, index),
  };
}

/**
 * Lists whose items are put in order and moved between them, as a course's sections and
 * their steps are: ui-sdk's `createTransfer`, its behaviour without React; sortable.tsx
 * renders it. While an item moves, the app renders the order `onDraftChange` gives, so the
 * others make room for it.
 *
 * An item moves by its handle, a button: the row around it has fields and buttons of its own.
 *
 * ```
 * pointer          drag the handle; a copy follows it, the item shows where it lands, a drag
 *                  near a scroller's edge scrolls it, Escape puts it back
 * Space, Enter     on the handle: pick the item up, then put it down
 * ↑ ↓ Home End     move it in its group
 * ← →              into the group before or after
 * Escape, Tab      put it back (Tab then goes on)
 * ```
 *
 * Each step is said to a screen reader, in the app's words (`message`). A controller
 * (`createSortableController`) and an agent move an item with `move(key, group, index)`.
 */
export const sortable = definePrimitive({
  name: 'sortable',
  options: {
    value: 'value',
    defaultValue: 'value',
    onValueChange: 'callback',
    onDraftChange: 'callback',
    disabled: 'boolean',
    label: 'action',
    groupLabel: 'action',
    message: 'action',
    controller: 'value',
  },
  controlled: ['value'],
  state: initialState,
  sync: (options: SortableOptions) => (options.value === undefined ? {} : { value: options.value }),
  api: createApi,
  agent: { actions: ['move'] },
  slots: (slot) => ({
    root: slot({}),
    // Where its items are, so a drag finds the group it's over, an empty one too.
    group: slot<SortablePartProps>({
      props: { value: 'string' },
      bind: (el, { api, key }) => api.transfer.bindList(el, key),
    }),
    item: slot<SortablePartProps>({
      props: { value: 'string' },
      // `data-moving` while it's picked up, `data-dragging` while a pointer drags it. The mark says
      // it's an item when the part it's drawn as (a Card, a Row) keeps its own slot.
      attrs: (state, { api, key }) => ({
        'data-sortable-item': '',
        'data-moving': api.transfer.moving(state, key) ? '' : undefined,
        'data-dragging': api.transfer.dragging(state, key) ? '' : undefined,
      }),
      bind: (el, { api, key }) => api.transfer.bindItem(el, key),
    }),
    // A native button: Space and Enter pick its item up instead of pressing it.
    handle: slot<SortablePartProps>({
      props: { value: 'string' },
      attrs: (state, { api, key }) => ({
        type: 'button',
        'aria-pressed': String(api.transfer.moving(state, key)),
      }),
      on: {
        keydown: (event, { api, key }) => {
          api.transfer.keydown(event as KeyboardEvent, key);
        },
        pointerdown: (event, { api, key }) => api.transfer.pointerdown(event as PointerEvent, key),
      },
    }),
  }),
});
