'use client';

import { mergeProps, renderElement } from '@ui-sdk/react/primitive';
import type { PartProps } from '@ui-sdk/react/primitive';
import { createContext, use, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { MouseEvent } from 'react';

import { withClass } from '#/sdk/class-name.js';
import { withLook } from '#/sdk/look.js';
import type { Loose } from '#/sdk/loose.js';
import { usePanel } from '#/utils/panel.js';
import { createChange, createStore, useStore } from '#/utils/store.js';
import type { ChangeDetails, Store } from '#/utils/store.js';
import type { Look } from '#/variants/variant-of.js';

export type CollapsibleOpenChangeReason = 'trigger-press' | 'find-in-page' | 'imperative';

export type CollapsibleOpenChangeDetails = ChangeDetails<CollapsibleOpenChangeReason>;

/** What `className`, `style`, `render` and children of a function read on every part. */
export type CollapsibleState = {
  open: boolean;
  /** Whether the trigger ignores presses: the `open` prop and a controller still open and close it. */
  disabled: boolean;
};

/** A change from outside: why, and the event behind it (`imperative`, none, by default). */
export type CollapsibleChangeOptions = { reason?: CollapsibleOpenChangeReason; event?: Event };

/**
 * Opens and closes a Collapsible from anywhere, given to it as `controller`. Each write runs its
 * `onOpenChange` as a press does, and returns `false` when it was canceled or changed nothing.
 */
export interface CollapsibleController {
  isOpen(): boolean;
  setOpen(open: boolean, options?: CollapsibleChangeOptions): boolean;
  open(options?: CollapsibleChangeOptions): boolean;
  close(options?: CollapsibleChangeOptions): boolean;
  toggle(options?: CollapsibleChangeOptions): boolean;
  /** Focuses the trigger. */
  focus(): void;
}

/** What the parts share, the same for as long as the Collapsible is on the page. */
type Shared = {
  store: Store<boolean>;
  setOpen: (open: boolean, options?: CollapsibleChangeOptions) => boolean;
  complete: (open: boolean) => void;
  trigger: () => HTMLElement | null;
  connectTrigger: (trigger: HTMLElement | null) => void;
};

const targets = new WeakMap<CollapsibleController, Shared>();

export function createCollapsibleController(): CollapsibleController {
  const controller: CollapsibleController = {
    isOpen: () => targets.get(controller)?.store.get() ?? false,
    setOpen: (open, options) => targets.get(controller)?.setOpen(open, options) ?? false,
    open: (options) => controller.setOpen(true, options),
    close: (options) => controller.setOpen(false, options),
    toggle: (options) => controller.setOpen(!controller.isOpen(), options),
    focus: () => targets.get(controller)?.trigger()?.focus(),
  };

  return controller;
}

type CollapsibleContextValue = { shared: Shared; disabled: boolean; id: string };

const CollapsibleContext = createContext<CollapsibleContextValue | null>(null);

function useCollapsible(part: string) {
  const context = use(CollapsibleContext);

  if (!context) {
    throw new Error(`${part} goes inside a Collapsible.`);
  }

  const open = useStore(context.shared.store, (current) => current);

  return { ...context, state: { open, disabled: context.disabled } };
}

function stateAttributes(state: CollapsibleState) {
  return {
    'data-open': state.open ? '' : undefined,
    'data-closed': state.open ? undefined : '',
    'data-disabled': state.disabled ? '' : undefined,
  };
}

export type CollapsibleProps = Loose<PartProps<'div', CollapsibleState>> &
  Look<'collapsible'> & {
    /** Whether the panel is open: pass it to control the collapsible. */
    open?: boolean | undefined;
    /** Whether the panel is open at first, when uncontrolled. */
    defaultOpen?: boolean | undefined;
    /** Runs when the panel wants to open or close: `details.reason` says why, `details.cancel()` stops it. */
    onOpenChange?: ((open: boolean, details: CollapsibleOpenChangeDetails) => void) | undefined;
    /** Runs once the panel has finished opening or closing, after its animation. */
    onOpenChangeComplete?: ((open: boolean) => void) | undefined;
    /** Stops the trigger from opening or closing the panel; it stays focusable. */
    disabled?: boolean | undefined;
    /** Opens and closes the panel from anywhere: `createCollapsibleController()`. */
    controller?: CollapsibleController | undefined;
  };

/**
 * One panel shown or hidden by its trigger, on the code of Accordion's panel, with none of ui-sdk's.
 * The parts carry `data-open` or `data-closed` (a chevron in the trigger turns with
 * `group-data-open:`), the panel animates `--collapsible-panel-height` and leaves the page when
 * closed (`keepMounted` keeps it). `onOpenChange` gets `(open, details)`.
 *
 * ```tsx
 * <Collapsible>
 *   <CollapsibleTrigger>Details <ChevronDownIcon className="group-data-open:rotate-180" /></CollapsibleTrigger>
 *   <CollapsiblePanel>…</CollapsiblePanel>
 * </Collapsible>
 * ```
 *
 * Its look is the app's CSS, by slots and states.
 */
export function Collapsible({
  open: given,
  defaultOpen = false,
  onOpenChange,
  onOpenChangeComplete,
  disabled = false,
  controller,
  render,
  ...props
}: CollapsibleProps) {
  const [store] = useState(() => createStore(given ?? defaultOpen));
  const id = useId();

  // A controlled value reaches the parts through the store.
  useLayoutEffect(() => {
    if (given !== undefined) {
      store.set(given);
    }
  }, [store, given]);

  // What the callbacks read when they run, not when the context was made.
  const latest = useRef({ controlled: given !== undefined, onOpenChange, onOpenChangeComplete });

  useLayoutEffect(() => {
    latest.current = { controlled: given !== undefined, onOpenChange, onOpenChangeComplete };
  });

  const [shared] = useState<Shared>(() => {
    let trigger: HTMLElement | null = null;

    return {
      store,
      setOpen: (open, { reason = 'imperative', event } = {}) => {
        if (open === store.get()) {
          return false;
        }

        const details = createChange(reason, event);

        latest.current.onOpenChange?.(open, details);

        if (details.isCanceled) {
          return false;
        }

        if (!latest.current.controlled) {
          store.set(open);
        }

        return true;
      },
      complete: (open) => latest.current.onOpenChangeComplete?.(open),
      trigger: () => trigger,
      connectTrigger: (node) => {
        trigger = node;
      },
    };
  });

  useLayoutEffect(() => {
    if (!controller) {
      return undefined;
    }

    targets.set(controller, shared);

    return () => {
      targets.delete(controller);
    };
  }, [controller, shared]);

  const open = useStore(store, (current) => current);
  const state: CollapsibleState = { open, disabled };
  const context = useMemo(() => ({ shared, disabled, id }), [shared, disabled, id]);

  return (
    <CollapsibleContext value={context}>
      {renderElement(
        'div',
        {
          ...withLook('collapsible', props),
          ...stateAttributes(state),
          'data-slot': 'collapsible',
        },
        render,
        state,
      )}
    </CollapsibleContext>
  );
}

export type CollapsibleTriggerProps = Loose<PartProps<'button', CollapsibleState>>;

export function CollapsibleTrigger({
  className,
  render,
  onClick,
  ...props
}: CollapsibleTriggerProps) {
  const { shared, id, state } = useCollapsible('CollapsibleTrigger');

  const press = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);

    if (event.defaultPrevented) {
      return;
    }

    if (state.disabled) {
      event.preventDefault();

      return;
    }

    const button = event.currentTarget;

    // Safari doesn't focus a button that is pressed: Tab would go on from elsewhere.
    if (button.ownerDocument.activeElement !== button) {
      button.focus({ preventScroll: true, focusVisible: false });
    }

    shared.setOpen(!shared.store.get(), { reason: 'trigger-press', event: event.nativeEvent });
  };

  return renderElement(
    'button',
    mergeProps(
      {
        type: 'button',
        id: `${id}-trigger`,
        ...props,
        // `group` is no look but a marker the app's own chevron reads (`group-data-open:rotate-180`,
        // above), so it stays a class beside the app's.
        className: withClass('group', className),
        'aria-expanded': state.open,
        // A closed panel is out of the page, or hidden.
        'aria-controls': state.open ? `${id}-panel` : undefined,
        'aria-disabled': state.disabled ? 'true' : undefined,
        ...stateAttributes(state),
        'data-slot': 'collapsible-trigger',
        onClick: press,
      },
      { ref: shared.connectTrigger },
    ),
    render,
    state,
  );
}

export type CollapsiblePanelProps = Loose<PartProps<'div', CollapsibleState>> & {
  /** Stays in the page, hidden, while closed. */
  keepMounted?: boolean | undefined;
  /** Stays findable while closed (`hidden="until-found"`): the browser's find in page opens it. */
  hiddenUntilFound?: boolean | undefined;
};

/** Padding goes on a child: the panel's height is measured. */
export function CollapsiblePanel({
  keepMounted = false,
  hiddenUntilFound = false,
  render,
  ...props
}: CollapsiblePanelProps) {
  const { shared, id, state } = useCollapsible('CollapsiblePanel');

  const { setPanel, closed, attributes } = usePanel({
    name: 'collapsible',
    open: state.open,
    findable: hiddenUntilFound,
    onFound: (event) => shared.setOpen(true, { reason: 'find-in-page', event }),
    onComplete: shared.complete,
    trigger: shared.trigger,
  });

  if (closed && !keepMounted && !hiddenUntilFound) {
    return null;
  }

  return renderElement(
    'div',
    mergeProps(
      {
        id: `${id}-panel`,
        ...props,
        ...attributes,
        'data-slot': 'collapsible-panel',
        ...stateAttributes(state),
      },
      { ref: setPanel },
    ),
    render,
    state,
  );
}
