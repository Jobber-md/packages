'use client';

import { mergeProps, renderElement } from '@ui-sdk/react/primitive';
import type { PartProps } from '@ui-sdk/react/primitive';
import { ariaKeyshortcuts, useShortcut, useShortcutHint } from '@ui-sdk/react/shortcuts';
import { XIcon } from 'lucide-react';
import { createContext, use, useEffect, useId, useLayoutEffect, useMemo, useState } from 'react';
import type { FocusEvent, MouseEvent, PointerEvent, ReactNode, RefObject } from 'react';

import { Button } from '#/components/button/button.js';
import type { ButtonProps } from '#/components/button/button.js';
import type { Loose } from '#/sdk/loose.js';
import { follow } from '#/utils/place.js';
import type { PopupAlign, PopupAnchor, PopupSide } from '#/utils/place.js';
import {
  changePopup,
  connectContent,
  connectRoot,
  connectTrigger,
  createPopupController,
  inside,
  phaseAttributes,
  popupOf,
  pushLayer,
  settle,
  stopWaiting,
  usePopupPhase,
  wait,
} from '#/utils/popup.js';
import type { AnyPopupController, Popup, PopupController, PopupRoot } from '#/utils/popup.js';
import { useStore } from '#/utils/store.js';
import type { ChangeDetails } from '#/utils/store.js';

export type PopoverOpenChangeReason =
  | 'trigger-press'
  | 'trigger-hover'
  | 'outside-press'
  | 'escape-key'
  | 'focus-out'
  | 'close-press'
  | 'anchor-hidden'
  | 'shortcut'
  | 'imperative';

/** Opens, closes and reads a popover from anywhere, and connects triggers outside it. */
export type PopoverController<Payload = unknown> = PopupController<
  Payload,
  PopoverOpenChangeReason
>;

export function createPopoverController<Payload = unknown>(): PopoverController<Payload> {
  return createPopupController<Payload, PopoverOpenChangeReason>();
}

export type PopoverProps = {
  /** Whether it is open: pass it to control the popover. */
  open?: boolean | undefined;
  defaultOpen?: boolean | undefined;
  /** Runs when it wants to open or close: `details.reason` says why, `details.cancel()` stops it. */
  onOpenChange?:
    | ((open: boolean, details: ChangeDetails<PopoverOpenChangeReason>) => void)
    | undefined;
  /** Runs once it has finished opening or closing, after its animation. */
  onOpenChangeComplete?: ((open: boolean) => void) | undefined;
  /** Whether resting the pointer on the trigger opens it; a press still does. */
  openOnHover?: boolean | undefined;
  /** How long the pointer rests on the trigger before it opens, with `openOnHover`: 300 ms. */
  delay?: number | undefined;
  /** How long it stays once the pointer leaves it and its trigger, with `openOnHover`: 0. */
  closeDelay?: number | undefined;
  /** Keys that open and close it, like `'mod+i'`: a PopoverShortcut shows them. */
  shortcut?: string | undefined;
  controller?: AnyPopupController | undefined;
  children?: ReactNode;
};

type PopoverContextValue = {
  popup: Popup;
  id: string;
  shortcut: string | undefined;
  openOnHover: boolean;
  delay: number;
  closeDelay: number;
};

const PopoverContext = createContext<PopoverContextValue | null>(null);

/** Each popover's `onOpenChangeComplete`, for its content, which runs it after the motion. */
const popupDone = new WeakMap<Popup, ((open: boolean) => void) | undefined>();

/** Time the pointer has to cross from the trigger onto a popover opened by hover. */
const CROSSING = 100;

/**
 * On the browser's popover, with no ui-sdk part behind it: the content is the popup itself, a
 * dialog placed against its trigger and shown in the browser's top layer (`popover="manual"`), in
 * place, without a portal or a positioner. A press on the trigger opens it and moves focus into
 * it (its first control, or the panel itself); Escape, a press outside or focus leaving it close
 * it and give focus back to the trigger. Each part sets the `data-slot` ui-sdk's did
 * (`popover-trigger`, `popover-content`, …), and the content the same state attributes.
 *
 * ```tsx
 * <Popover>
 *   <PopoverTrigger render={<Button variant="outline" tone="neutral" />}>…</PopoverTrigger>
 *   <PopoverContent align="end">
 *     <PopoverTitle>…</PopoverTitle>
 *   </PopoverContent>
 * </Popover>
 * ```
 *
 * A trigger elsewhere (a toolbar's button) and an open from code take a `controller` from
 * `createPopoverController()`, on the Popover and on that trigger: `controller.open({ anchor })`
 * places it against something else for that open.
 */
export function Popover({
  open,
  defaultOpen = false,
  onOpenChange,
  onOpenChangeComplete,
  openOnHover = false,
  delay = 300,
  closeDelay = 0,
  shortcut,
  controller,
  children,
}: PopoverProps) {
  const [own] = useState(() => {
    const created = createPopoverController();

    if (defaultOpen) {
      created.setOpen(true);
    }

    return created;
  });

  const popup = popupOf(controller ?? own);
  const id = useId();

  useLayoutEffect(() => {
    connectRoot(popup, {
      disabled: false,
      controlled: open !== undefined,
      onOpenChange: onOpenChange as PopupRoot['onOpenChange'],
    });
    popupDone.set(popup, onOpenChangeComplete);

    const state = popup.store.get();

    if (open !== undefined && open !== state.open) {
      popup.store.set({ ...state, open });

      if (!open) {
        settle(popup, { reason: 'imperative', event: undefined, returnValue: undefined });
      }
    }
  });

  useEffect(() => () => connectRoot(popup, null), [popup]);

  useShortcut(shortcut, (event) => toggleBy(popup, null, event));

  const context = useMemo(
    () => ({ popup, id, shortcut, openOnHover, delay, closeDelay }),
    [popup, id, shortcut, openOnHover, delay, closeDelay],
  );

  return <PopoverContext value={context}>{children}</PopoverContext>;
}

/** A shortcut's press: it opens the popover from the trigger, or closes it. */
function toggleBy(popup: Popup, trigger: HTMLElement | null, event: KeyboardEvent) {
  const [first] = popup.triggers;
  const open = popup.store.get().open;

  changePopup(popup, !open, {
    reason: 'shortcut',
    event,
    trigger: open ? undefined : (trigger ?? first ?? null),
  });
}

/** A trigger's own shortcut, for the PopoverShortcut inside it. */
const TriggerShortcutContext = createContext<string | undefined>(undefined);

function usePopover(controller: AnyPopupController | undefined) {
  const context = use(PopoverContext);
  const popup = controller ? popupOf(controller) : context?.popup;

  if (!popup) {
    throw new Error('A part of a popover sits in a Popover, or takes its controller.');
  }

  return { popup, context: context?.popup === popup ? context : null };
}

/** What `className`, `style`, `render` and children of a function read on a trigger. */
export type PopoverTriggerState = { open: boolean; disabled: boolean };

export type PopoverTriggerProps = Loose<PartProps<'button', PopoverTriggerState>> & {
  /** Data for the content to show when this trigger opens the popover. */
  payload?: unknown;
  /** Connects a trigger outside the Popover (a toolbar's button) to it, by its controller. */
  controller?: AnyPopupController | undefined;
  /** Keys that press the trigger, like `'mod+i'`: `aria-keyshortcuts`, and a PopoverShortcut inside shows them. */
  shortcut?: string | undefined;
};

/**
 * What opens and closes the popover: a button, or the element `render` gives. While the popover
 * is open from it, it has `data-open` and `aria-expanded`, and points at the popover.
 */
export function PopoverTrigger({
  payload,
  controller,
  shortcut,
  render,
  children,
  ...props
}: PopoverTriggerProps) {
  const { popup, context } = usePopover(controller);
  const id = useId();
  const [node, setNode] = useState<HTMLElement | null>(null);
  const active = useStore(popup.store, (state) => state.open && state.trigger === node);
  const disabled = Boolean(props.disabled);
  const hover = context?.openOnHover ?? false;

  useShortcut(disabled ? null : shortcut, (event) => toggleBy(popup, node, event));

  useEffect(() => connectTrigger(popup, node), [popup, node]);

  const own = {
    // An id, so a popover without a title is named by the trigger it opened from.
    id,
    type: render === undefined ? 'button' : undefined,
    'aria-haspopup': 'dialog',
    'aria-expanded': active,
    'aria-controls': active ? (context ? `${context.id}-content` : popup.content?.id) : undefined,
    'data-open': active ? '' : undefined,
    'data-closed': active ? undefined : '',
    'data-slot': 'popover-trigger',
    'aria-keyshortcuts': shortcut ? ariaKeyshortcuts(shortcut) : undefined,
    // A PopoverShortcut inside shows the trigger's own keys.
    children:
      shortcut === undefined
        ? children
        : (state: PopoverTriggerState) => (
            <TriggerShortcutContext value={shortcut}>
              {typeof children === 'function' ? children(state) : children}
            </TriggerShortcutContext>
          ),
    onClick: (event: MouseEvent) => {
      if (disabled || !node) {
        return;
      }

      stopWaiting(popup);
      changePopup(popup, !active, {
        reason: 'trigger-press',
        event: event.nativeEvent,
        trigger: node,
        payload,
      });
    },
    onPointerEnter: (event: PointerEvent) => {
      if (!hover || disabled || !node || event.pointerType === 'touch') {
        return;
      }

      const native = event.nativeEvent;

      stopWaiting(popup);
      wait(
        popup,
        () =>
          changePopup(popup, true, {
            reason: 'trigger-hover',
            event: native,
            trigger: node,
            payload,
          }),
        context?.delay ?? 0,
      );
    },
    onPointerLeave: (event: PointerEvent) => {
      if (!hover || event.pointerType === 'touch') {
        return;
      }

      const native = event.nativeEvent;
      const opened = popup.store.get();

      stopWaiting(popup);

      // Opened by a press, or holding focus, it stays: leaving only ends a hover's open.
      if (!opened.open || opened.reason !== 'trigger-hover') {
        return;
      }

      wait(
        popup,
        () => changePopup(popup, false, { reason: 'trigger-hover', event: native }),
        Math.max(context?.closeDelay ?? 0, CROSSING),
      );
    },
  };

  return renderElement('button', mergeProps(own, props, { ref: setNode }), render, {
    open: active,
    disabled,
  });
}

/** Where focus goes: `'auto'` (the part's choice), `'none'`, an element, a ref to one, or a selector inside the popover. */
export type PopoverFocusTarget = string | HTMLElement | RefObject<HTMLElement | null> | null;

/** What `className`, `style` and children of a function read on the popover. */
export type PopoverContentState<Payload = unknown> = {
  open: boolean;
  payload: Payload | undefined;
};

export type PopoverContentProps<Payload = unknown> = Loose<
  PartProps<'div', PopoverContentState<Payload>>
> & {
  /** Which side of the trigger it opens on, flipped when there's no room: bottom by default. */
  side?: PopupSide | undefined;
  align?: PopupAlign | undefined;
  /** The gap to the trigger, in pixels: 8 by default. */
  sideOffset?: number | undefined;
  alignOffset?: number | undefined;
  /** Room kept from the viewport's edges, in pixels: 8 by default. */
  collisionPadding?: number | undefined;
  arrowPadding?: number | undefined;
  /** What it stands against instead of its trigger: an element, a selector, a point, a box. */
  anchor?: PopupAnchor | null | undefined;
  /**
   * Where focus goes when it opens: its first control by default (the panel itself after a tap,
   * so no on-screen keyboard rises), `"none"` to leave it where it is. Opening on hover never moves it.
   */
  initialFocus?: PopoverFocusTarget | undefined;
  /** Where focus goes when it closes with focus inside: the trigger by default. */
  finalFocus?: PopoverFocusTarget | undefined;
  /** Stays in the page, hidden, while closed, so its content keeps its state. */
  keepMounted?: boolean | undefined;
};

const focusable =
  'a[href], button:not(:disabled), input:not(:disabled):not([type="hidden"]), select:not(:disabled), textarea:not(:disabled), [contenteditable="true"], [tabindex]:not([tabindex="-1"])';

function targetOf(
  target: PopoverFocusTarget | undefined,
  popover: HTMLElement,
): HTMLElement | null {
  if (target === undefined || target === null || target === 'auto' || target === 'none') {
    return null;
  }

  if (typeof target === 'string') {
    return popover.querySelector<HTMLElement>(target);
  }

  return target instanceof HTMLElement ? target : target.current;
}

/**
 * The popover's own part with the slot, not one of a popover open inside it. The title and the
 * description are server components and hold no `id`, so they get it here.
 */
function partOf(popover: HTMLElement, slot: string, id: string): HTMLElement | null {
  for (const part of popover.querySelectorAll<HTMLElement>(`[data-slot="${slot}"]`)) {
    if (part.closest('[popover]') === popover) {
      part.id ||= id;

      return part;
    }
  }

  return null;
}

/**
 * The popover: a dialog 8px off the trigger, 8px clear of the viewport edges, named by its
 * PopoverTitle (or the trigger without one) and described by its PopoverDescription. Placement
 * props (side, align, sideOffset) and `className` go to it. Its look is CSS (popover.css), so a
 * `className` of the app's sits above it. It leaves the page while closed, unless `keepMounted`.
 */
export function PopoverContent<Payload = unknown>({
  side = 'bottom',
  align = 'center',
  sideOffset = 8,
  alignOffset = 0,
  collisionPadding = 8,
  arrowPadding = 10,
  anchor,
  initialFocus = 'auto',
  finalFocus = 'auto',
  keepMounted = false,
  render,
  style,
  ...props
}: PopoverContentProps<Payload>) {
  const { popup, context } = usePopover(undefined);
  const id = useId();
  const [node, setNode] = useState<HTMLElement | null>(null);
  const open = useStore(popup.store, (state) => state.open);
  const payload = useStore(popup.store, (state) => state.payload) as Payload | undefined;
  const phase = usePopupPhase(open, node, popupDone.get(popup));
  const contentId = `${context?.id ?? id}-content`;

  useLayoutEffect(() => connectContent(popup, node), [popup, node]);

  // Placed against the trigger (or its anchor) for as long as it shows.
  useLayoutEffect(() => {
    if (!node || phase === 'closed') {
      return undefined;
    }

    const [first] = popup.triggers;

    return follow(
      node,
      () => anchor ?? popup.store.get().anchor ?? popup.store.get().trigger ?? first ?? null,
      { side, align, sideOffset, alignOffset, collisionPadding, arrowPadding },
      () => changePopup(popup, false, { reason: 'anchor-hidden' }),
    );
  }, [
    node,
    phase,
    popup,
    anchor,
    side,
    align,
    sideOffset,
    alignOffset,
    collisionPadding,
    arrowPadding,
  ]);

  // Named by its title, or by the trigger without one, and described by its description.
  useLayoutEffect(() => {
    if (!node || phase === 'closed') {
      return;
    }

    const title = partOf(node, 'popover-title', `${contentId}-title`);
    const description = partOf(node, 'popover-description', `${contentId}-description`);

    if (props['aria-label'] === undefined && props['aria-labelledby'] === undefined) {
      const name = title?.id || popup.store.get().trigger?.id;

      if (name) {
        node.setAttribute('aria-labelledby', name);
      } else {
        node.removeAttribute('aria-labelledby');
      }
    }

    if (props['aria-describedby'] === undefined) {
      if (description) {
        node.setAttribute('aria-describedby', description.id);
      } else {
        node.removeAttribute('aria-describedby');
      }
    }
  });

  // Focus moves in as it opens (not on hover), and back to the trigger as it closes.
  useLayoutEffect(() => {
    if (!node) {
      return;
    }

    const state = popup.store.get();

    if (phase === 'starting' && state.reason !== 'trigger-hover' && initialFocus !== 'none') {
      const touch =
        state.event instanceof window.PointerEvent && state.event.pointerType === 'touch';
      const target =
        targetOf(initialFocus, node) ??
        (touch ? null : node.querySelector<HTMLElement>(focusable)) ??
        node;

      target.focus({ preventScroll: true });
    }

    if (
      phase === 'ending' &&
      finalFocus !== 'none' &&
      node.contains(node.ownerDocument.activeElement)
    ) {
      const [first] = popup.triggers;

      (targetOf(finalFocus, node) ?? state.trigger ?? first)?.focus({ preventScroll: true });
    }
  }, [node, phase, popup, initialFocus, finalFocus]);

  // While open it hears Escape and a press outside.
  useEffect(() => {
    if (!open || !node?.ownerDocument.defaultView) {
      return undefined;
    }

    return pushLayer(
      {
        popup,
        escape: (event) => changePopup(popup, false, { reason: 'escape-key', event }),
        outside: (event) => changePopup(popup, false, { reason: 'outside-press', event }),
      },
      node.ownerDocument.defaultView,
    );
  }, [open, node, popup]);

  const closed = phase === 'closed';

  if (closed && !open && !keepMounted) {
    return null;
  }

  const own = {
    id: contentId,
    role: 'dialog',
    tabIndex: -1,
    popover: 'manual',
    hidden: closed || undefined,
    ...phaseAttributes(open, phase),
    'data-presentation': 'popover',
    'data-slot': 'popover-content',
    // Focus leaving for somewhere else on the page closes it; the window losing it doesn't.
    onBlur: (event: FocusEvent) => {
      const next = event.relatedTarget;

      if (next instanceof Node && !inside(popup, next)) {
        changePopup(popup, false, { reason: 'focus-out', event: event.nativeEvent });
      }
    },
    onPointerEnter: () => stopWaiting(popup),
    onPointerLeave: (event: PointerEvent) => {
      const state = popup.store.get();

      if (
        !context?.openOnHover ||
        state.reason !== 'trigger-hover' ||
        event.pointerType === 'touch'
      ) {
        return;
      }

      const native = event.nativeEvent;

      wait(
        popup,
        () => changePopup(popup, false, { reason: 'trigger-hover', event: native }),
        Math.max(context.closeDelay, CROSSING),
      );
    },
  };

  return renderElement(
    'div',
    mergeProps(own, props, {
      ref: setNode,
      // A class that sets `display` doesn't show it while closed.
      style: (state: PopoverContentState<Payload>) => ({
        ...(typeof style === 'function' ? style(state) : style),
        ...(closed ? { display: 'none' } : {}),
      }),
    }),
    render,
    { open, payload },
  );
}

/** Closes the popover. Renders a `button`, or the element `render` gives. */
export function PopoverClose({ render, ...props }: Loose<PartProps<'button'>>) {
  const { popup } = usePopover(undefined);

  const own = {
    type: render === undefined ? 'button' : undefined,
    'data-slot': 'popover-close',
    onClick: (event: MouseEvent) =>
      changePopup(popup, false, { reason: 'close-press', event: event.nativeEvent }),
  };

  return renderElement('button', mergeProps(own, props), render);
}

export type PopoverCloseButtonProps = Omit<ButtonProps, 'aria-label' | 'children'> & {
  /** What the × is called for a screen reader: "Close" by default. */
  'aria-label'?: string | undefined;
};

/**
 * The × in the popover's top end corner, which closes it. Write it last in the content: it
 * sits in the corner, and the focus goes to what comes first.
 */
export function PopoverCloseButton({
  'aria-label': label = 'Close',
  ...props
}: PopoverCloseButtonProps) {
  return (
    <PopoverClose
      data-close-button=""
      render={<Button variant="ghost" tone="neutral" size="sm" {...props} aria-label={label} />}
    >
      <XIcon aria-hidden />
    </PopoverClose>
  );
}

export type PopoverShortcutProps = Loose<PartProps<'kbd', { text: string }>> & {
  /** The keys to show: the trigger's `shortcut` inside one, else the Popover's. */
  shortcut?: string | undefined;
};

/**
 * The keys that open the popover, as the person's keyboard shows them (⌘K, Ctrl+K): put it in the
 * trigger, after its text. Sighted users only: the trigger's `aria-keyshortcuts` says it.
 */
export function PopoverShortcut({ shortcut, render, ...props }: PopoverShortcutProps) {
  const trigger = use(TriggerShortcutContext);
  const context = use(PopoverContext);
  const { text } = useShortcutHint(shortcut ?? trigger ?? context?.shortcut ?? '');

  return renderElement(
    'kbd',
    { 'aria-hidden': true, 'data-slot': 'popover-shortcut', children: text, ...props },
    render,
    { text },
  );
}
