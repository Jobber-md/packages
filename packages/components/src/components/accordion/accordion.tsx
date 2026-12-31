'use client';

import { mergeProps, renderElement } from '@ui-sdk/react/primitive';
import type { PartProps } from '@ui-sdk/react/primitive';
import { createContext, use, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { MouseEvent } from 'react';

import { withLook } from '#/sdk/look.js';
import type { Loose } from '#/sdk/loose.js';
import { usePanel } from '#/utils/panel.js';
import { createChange, createStore, useStore } from '#/utils/store.js';
import type { ChangeDetails, Store } from '#/utils/store.js';
import type { Look } from '#/variants/variant-of.js';

export type AccordionChangeReason = 'trigger-press' | 'find-in-page' | 'imperative';

export type AccordionChangeDetails = ChangeDetails<AccordionChangeReason>;

export type AccordionState<Value extends string = string> = {
  /** The open items' values. */
  value: Value[];
  disabled: boolean;
  multiple: boolean;
};

export type AccordionItemState = {
  /** Whether the accordion's value holds this item's. */
  open: boolean;
  /** Whether it can't open or close. */
  disabled: boolean;
};

export type AccordionProps<Value extends string = string> = Loose<
  Omit<PartProps<'div', AccordionState<Value>>, 'defaultValue' | 'onChange'>
> &
  Look<'accordion'> & {
    /** The open items' values, to control it. */
    value?: Value[] | undefined;
    /** The items open at first, when uncontrolled. */
    defaultValue?: Value[] | undefined;
    /** Runs when items want to open or close; `details.cancel()` stops it. */
    onValueChange?: ((value: Value[], details: AccordionChangeDetails) => void) | undefined;
    /** Several items open at once; otherwise opening one closes the others. */
    multiple?: boolean | undefined;
    /** Whether the one open item can close: true by default. */
    collapsible?: boolean | undefined;
    /** Stops every item from opening or closing; the triggers stay focusable. */
    disabled?: boolean | undefined;
    /** Closed panels stay in the page, hidden, instead of leaving it. */
    keepMounted?: boolean | undefined;
    /** Closed panels stay findable (`hidden="until-found"`): the browser's find in page opens them. */
    hiddenUntilFound?: boolean | undefined;
    /** Opens and closes its items from anywhere: `createAccordionController()`. */
    controller?: AccordionController<Value> | undefined;
  };

/** What the accordion knows of an item on the page, for a change that isn't its trigger's. */
type RegisteredItem = {
  disabled: () => boolean;
  onOpenChange: () => AccordionItemProps['onOpenChange'];
  focus: () => void;
};

type AccordionContextValue = {
  store: Store<string[]>;
  disabled: boolean;
  multiple: boolean;
  keepMounted: boolean;
  hiddenUntilFound: boolean;
  /** Opens or closes an item, through its own and the accordion's callbacks. */
  change(
    value: string,
    open: boolean,
    reason: AccordionChangeReason,
    event: Event | undefined,
  ): boolean;
  /** Whether an open item may close: not the one item that must stay open. */
  mayClose(value: string): boolean;
  /** Puts an item on the accordion's list while it's on the page. */
  register(value: string, item: RegisteredItem): () => void;
};

const AccordionContext = createContext<AccordionContextValue | null>(null);

type ItemContextValue = {
  value: string;
  disabled: boolean;
  triggerId: string;
  panelId: string;
  onOpenChangeComplete: AccordionItemProps['onOpenChangeComplete'];
};

const ItemContext = createContext<ItemContextValue | null>(null);

function useAccordion(part: string) {
  const accordion = use(AccordionContext);

  if (!accordion) {
    throw new Error(`${part} goes inside an Accordion.`);
  }

  return accordion;
}

function useItem(part: string) {
  const item = use(ItemContext);

  if (!item) {
    throw new Error(`${part} goes inside an AccordionItem.`);
  }

  return item;
}

/** The item's state, from the accordion's store: it re-renders only when its own changes. */
function useItemState(part: string): AccordionItemState & { mayClose: boolean } {
  const accordion = useAccordion(part);
  const item = useItem(part);
  const open = useStore(accordion.store, (value) => value.includes(item.value));

  return {
    open,
    disabled: accordion.disabled || item.disabled,
    mayClose: useStore(accordion.store, () => accordion.mayClose(item.value)),
  };
}

function stateAttributes(state: AccordionItemState) {
  return {
    'data-open': state.open ? '' : undefined,
    'data-closed': state.open ? undefined : '',
    'data-disabled': state.disabled ? '' : undefined,
  };
}

/** A change from outside: why, and the event behind it (`imperative`, none, by default). */
export type AccordionChangeOptions = { reason?: AccordionChangeReason; event?: Event };

/**
 * Opens and closes an Accordion's items from anywhere, given to it as `controller`. Each write
 * runs the item's and the accordion's callbacks as a press does, and returns `false` when it was
 * canceled or changed nothing.
 */
export interface AccordionController<Value extends string = string> {
  getValue(): Value[];
  setValue(value: Value[], options?: AccordionChangeOptions): boolean;
  isOpen(value: Value): boolean;
  open(value: Value, options?: AccordionChangeOptions): boolean;
  close(value: Value, options?: AccordionChangeOptions): boolean;
  toggle(value: Value, options?: AccordionChangeOptions): boolean;
  /** Opens every enabled item: only with `multiple`. */
  openAll(options?: AccordionChangeOptions): boolean;
  closeAll(options?: AccordionChangeOptions): boolean;
  /** Focuses an item's trigger, or the first one. */
  focus(value?: Value): void;
}

type ControllerTarget = {
  store: Store<string[]>;
  context: AccordionContextValue;
  items: Map<string, RegisteredItem>;
  setValue(next: string[], reason: AccordionChangeReason, event: Event | undefined): boolean;
};

const targets = new WeakMap<AccordionController, ControllerTarget>();

const reasonOf = (options?: AccordionChangeOptions) => options?.reason ?? 'imperative';

export function createAccordionController<
  Value extends string = string,
>(): AccordionController<Value> {
  const target = () => targets.get(controller);

  const controller: AccordionController<Value> = {
    getValue: () => (target()?.store.get() ?? []) as Value[],
    setValue: (value, options) =>
      target()?.setValue(value, reasonOf(options), options?.event) ?? false,
    isOpen: (value) => controller.getValue().includes(value),
    open: (value, options) =>
      target()?.context.change(value, true, reasonOf(options), options?.event) ?? false,
    close: (value, options) =>
      target()?.context.change(value, false, reasonOf(options), options?.event) ?? false,
    toggle: (value, options) =>
      controller.isOpen(value) ? controller.close(value, options) : controller.open(value, options),
    openAll(options) {
      const current = target();

      if (!current?.context.multiple) {
        return false;
      }

      const enabled = [...current.items].filter(([, item]) => !item.disabled());

      return current.setValue(
        enabled.map(([value]) => value),
        reasonOf(options),
        options?.event,
      );
    },
    closeAll(options) {
      const current = target();

      if (!current) {
        return false;
      }

      return current.setValue(
        current.store.get().filter((value) => !current.context.mayClose(value)),
        reasonOf(options),
        options?.event,
      );
    },
    focus(value) {
      const items = target()?.items;
      const item = value === undefined ? items?.values().next().value : items?.get(value);

      item?.focus();
    },
  };

  return controller;
}

/**
 * The same parts as ui-sdk's accordion, with none of its code: one item open at a time unless
 * `multiple`; the value is always an array of the open items' values (an item without `value`
 * gets an id). The trigger stands in its header, an `h3` (`level` for another), and draws its
 * chevron; the panel wraps its children in a padded div, since its height is measured. The open
 * items live in a store the parts read, so a press re-renders the two items it changes. Its look
 * is the app's CSS, by `data-open`, `data-starting-style` and `data-ending-style`.
 *
 * ```tsx
 * <Accordion>
 *   <AccordionItem value="score">
 *     <AccordionTrigger>Passing score</AccordionTrigger>
 *     <AccordionPanel>…</AccordionPanel>
 *   </AccordionItem>
 * </Accordion>
 * ```
 */
export function Accordion<Value extends string = string>({
  value,
  defaultValue,
  onValueChange,
  multiple = false,
  collapsible = true,
  disabled = false,
  keepMounted = false,
  hiddenUntilFound = false,
  controller,
  render,
  ...props
}: AccordionProps<Value>) {
  const [store] = useState(() => createStore<string[]>(value ?? defaultValue ?? []));
  const [items] = useState(() => new Map<string, RegisteredItem>());
  const controlled = value !== undefined;

  // A controlled value reaches the parts through the store.
  useLayoutEffect(() => {
    if (value !== undefined) {
      store.set(value);
    }
  }, [store, value]);

  // What the callbacks read when they run, not when the context was made.
  const latest = useRef({ onValueChange, multiple, collapsible, controlled });

  useLayoutEffect(() => {
    latest.current = { onValueChange, multiple, collapsible, controlled };
  });

  const [base] = useState(() => {
    const mayClose = (item: string) => {
      const { multiple: several, collapsible: closes } = latest.current;
      const current = store.get();

      return closes || several || !(current.length === 1 && current[0] === item);
    };

    /*
     * Runs the callbacks of the items whose state changes, then the accordion's; any of them
     * may cancel. Uncontrolled, the store takes the new value.
     */
    const setValue = (next: string[], reason: AccordionChangeReason, event: Event | undefined) => {
      const current = store.get();
      const { onValueChange: changed, controlled: held } = latest.current;
      const flipped = [...new Set([...current, ...next])].filter(
        (item) => current.includes(item) !== next.includes(item),
      );

      if (flipped.length === 0) {
        return false;
      }

      const details = createChange(reason, event);

      for (const item of flipped) {
        items.get(item)?.onOpenChange()?.(next.includes(item), details);
      }

      if (!details.isCanceled) {
        changed?.(next as Value[], details);
      }

      if (details.isCanceled) {
        return false;
      }

      if (!held) {
        store.set(next);
      }

      return true;
    };

    const change = (
      item: string,
      open: boolean,
      reason: AccordionChangeReason,
      event: Event | undefined,
    ) => {
      const current = store.get();

      if (open === current.includes(item) || (!open && !mayClose(item))) {
        return false;
      }

      if (open && items.get(item)?.disabled()) {
        return false;
      }

      const without = current.filter((given) => given !== item);
      const together = latest.current.multiple ? [...current, item] : [item];

      return setValue(open ? together : without, reason, event);
    };

    const register = (item: string, registered: RegisteredItem) => {
      items.set(item, registered);

      return () => {
        if (items.get(item) === registered) {
          items.delete(item);
        }
      };
    };

    return { store, mayClose, change, register, setValue };
  });

  // The root reads the open items only for what is a function of its state, so a press
  // re-renders the items it changes, not the whole accordion.
  const reads = [render, props.className, props.style, props.children].some(
    (given) => typeof given === 'function',
  );

  const open = useStore(store, (current) => (reads ? current : null));
  const state: AccordionState<Value> = {
    value: (open ?? store.get()) as Value[],
    disabled,
    multiple,
  };

  const context = useMemo<AccordionContextValue>(
    () => ({
      store,
      mayClose: base.mayClose,
      change: base.change,
      register: base.register,
      disabled,
      multiple,
      keepMounted,
      hiddenUntilFound,
    }),
    [store, base, disabled, multiple, keepMounted, hiddenUntilFound],
  );

  useLayoutEffect(() => {
    if (!controller) {
      return undefined;
    }

    const given = controller;

    targets.set(given, { store, context, items, setValue: base.setValue });

    return () => {
      targets.delete(given);
    };
  }, [controller, store, context, items, base]);

  return (
    <AccordionContext value={context}>
      {renderElement(
        'div',
        {
          'data-slot': 'accordion',
          'data-orientation': 'vertical',
          'data-disabled': disabled ? '' : undefined,
          ...withLook('accordion', props),
        },
        render,
        state,
      )}
    </AccordionContext>
  );
}

export type AccordionItemProps = Loose<PartProps<'div', AccordionItemState>> & {
  /** Names the item in the accordion's value: a generated id by default. */
  value?: string | undefined;
  /** Stops the item from opening or closing; its trigger stays focusable. */
  disabled?: boolean | undefined;
  /** Runs before the item opens or closes, before the accordion's `onValueChange`. */
  onOpenChange?: ((open: boolean, details: AccordionChangeDetails) => void) | undefined;
  /** Runs once its panel has finished opening or closing, after the animation. */
  onOpenChangeComplete?: ((open: boolean) => void) | undefined;
};

export function AccordionItem({
  value: given,
  disabled = false,
  onOpenChange,
  onOpenChangeComplete,
  render,
  ...props
}: AccordionItemProps) {
  const accordion = useAccordion('AccordionItem');
  const id = useId();
  const value = given ?? id;
  const triggerId = `${id}-trigger`;

  // What a change from outside the item reads when it runs: its latest props.
  const latest = useRef({ disabled, onOpenChange });

  useLayoutEffect(() => {
    latest.current = { disabled, onOpenChange };
  });

  useLayoutEffect(
    () =>
      accordion.register(value, {
        disabled: () => accordion.disabled || latest.current.disabled,
        onOpenChange: () => latest.current.onOpenChange,
        focus: () => document.getElementById(triggerId)?.focus(),
      }),
    [accordion, value, triggerId],
  );

  const item = useMemo<ItemContextValue>(
    () => ({ value, disabled, triggerId, panelId: `${id}-panel`, onOpenChangeComplete }),
    [value, disabled, triggerId, id, onOpenChangeComplete],
  );

  return (
    <ItemContext value={item}>
      <AccordionItemElement render={render} {...props} />
    </ItemContext>
  );
}

function AccordionItemElement({ render, ...props }: Loose<PartProps<'div', AccordionItemState>>) {
  const { mayClose: _, ...state } = useItemState('AccordionItem');

  return renderElement(
    'div',
    { 'data-slot': 'accordion-item', ...stateAttributes(state), ...props },
    render,
    state,
  );
}

/** Set by AccordionHeader: a trigger inside it doesn't draw a header of its own. */
const InHeaderContext = createContext(false);

/**
 * The heading around a trigger, for one with more than the trigger in it or an element of its
 * own (`render`); a trigger without it draws its own.
 */
export function AccordionHeader({ render, ...props }: Loose<PartProps<'h3', AccordionItemState>>) {
  const { mayClose: _, ...state } = useItemState('AccordionHeader');

  return (
    <InHeaderContext value>
      {renderElement(
        'h3',
        { 'data-slot': 'accordion-header', ...stateAttributes(state), ...props },
        render,
        state,
      )}
    </InHeaderContext>
  );
}

export type AccordionTriggerProps = Loose<PartProps<'button', AccordionItemState>> & {
  /** The level of the heading it stands in, when it draws its own: 3 by default. */
  level?: 2 | 3 | 4 | 5 | 6 | undefined;
};

/** Opens and closes its item, with a chevron; it stands in a heading of its own unless in one. */
export function AccordionTrigger({
  level,
  disabled: own = false,
  render,
  children,
  onClick,
  ...props
}: AccordionTriggerProps) {
  const inHeader = use(InHeaderContext);
  const accordion = useAccordion('AccordionTrigger');
  const item = useItem('AccordionTrigger');
  const { mayClose, ...itemState } = useItemState('AccordionTrigger');
  const state = { ...itemState, disabled: itemState.disabled || own };
  // The one item that must stay open says its trigger can't be pressed.
  const stuck = state.open && !mayClose;

  const press = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);

    if (event.defaultPrevented || state.disabled || stuck) {
      return;
    }

    accordion.change(item.value, !state.open, 'trigger-press', event.nativeEvent);
  };

  const trigger = renderElement(
    'button',
    {
      type: 'button',
      id: item.triggerId,
      'aria-controls': item.panelId,
      'aria-expanded': state.open,
      // Disabled triggers stay focusable, as the pattern asks.
      'aria-disabled': state.disabled || stuck ? 'true' : undefined,
      'data-slot': 'accordion-trigger',
      ...stateAttributes(state),
      ...props,
      onClick: press,
      children: (current: AccordionItemState) => (
        <>
          {typeof children === 'function' ? children(current) : children}
          <span data-slot="accordion-icon" aria-hidden />
        </>
      ),
    },
    render,
    state,
  );

  if (inHeader) {
    return trigger;
  }

  const Heading = `h${level ?? 3}` as const;

  return <AccordionHeader render={<Heading />}>{trigger}</AccordionHeader>;
}

/** The item's content, in a padded div: its height is measured for the motion. */
export function AccordionPanel({
  keepMounted: ownKeepMounted,
  hiddenUntilFound: ownHiddenUntilFound,
  render,
  children,
  ...props
}: Loose<PartProps<'div', AccordionItemState>> & {
  /** Stays in the page, hidden, while closed: over the accordion's. */
  keepMounted?: boolean | undefined;
  /** Stays findable while closed: over the accordion's. */
  hiddenUntilFound?: boolean | undefined;
}) {
  const accordion = useAccordion('AccordionPanel');
  const item = useItem('AccordionPanel');
  const { mayClose: _, ...state } = useItemState('AccordionPanel');
  const findable = ownHiddenUntilFound ?? accordion.hiddenUntilFound;
  const kept = findable || (ownKeepMounted ?? accordion.keepMounted);

  const { setPanel, closed, attributes } = usePanel({
    name: 'accordion',
    open: state.open,
    findable,
    onFound: (event) => accordion.change(item.value, true, 'find-in-page', event),
    onComplete: (open) => item.onOpenChangeComplete?.(open),
    trigger: () => document.getElementById(item.triggerId),
  });

  if (closed && !kept) {
    return null;
  }

  return renderElement(
    'div',
    mergeProps(
      {
        id: item.panelId,
        role: 'region',
        'aria-labelledby': item.triggerId,
        ...attributes,
        'data-slot': 'accordion-panel',
        ...stateAttributes(state),
        ...props,
        children: (current: AccordionItemState) => (
          <div data-slot="accordion-content">
            {typeof children === 'function' ? children(current) : children}
          </div>
        ),
      },
      { ref: setPanel },
    ),
    render,
    state,
  );
}
