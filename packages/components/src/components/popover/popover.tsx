'use client';

import { mergeProps, renderElement } from '@ui-sdk/react/primitive';
import type { PartProps } from '@ui-sdk/react/primitive';
import { ariaKeyshortcuts, useShortcut, useShortcutHint } from '@ui-sdk/react/shortcuts';
import {
  createContext,
  use,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { FocusEvent, MouseEvent, PointerEvent, ReactNode, RefObject } from 'react';

import { withLook } from '#/sdk/look.js';
import type { Loose } from '#/sdk/loose.js';
import type { PopupAlign, PopupAnchor, PopupSide } from '#/utils/place.js';
import {
  applyOpen,
  changePopup,
  connectContent,
  connectRoot,
  connectTrigger,
  createPopupController,
  inside,
  phaseAttributes,
  popupOf,
  returnFocus,
  stopWaiting,
  useDismissal,
  usePlacement,
  usePopupPhase,
  wait,
} from '#/utils/popup.js';
import type { AnyPopupController, Popup, PopupController } from '#/utils/popup.js';
import { useStore } from '#/utils/store.js';
import type { ChangeDetails } from '#/utils/store.js';
import type { Look } from '#/variants/variant-of.js';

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
      onOpenChange,
      onOpenChangeComplete,
    });

    if (open !== undefined) {
      applyOpen(popup, open);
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

  useLayoutEffect(() => connectTrigger(popup, node), [popup, node]);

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
> &
  Look<'popover-content'> & {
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
 * props (side, align, sideOffset) and `className` go to it. Its look is the app's CSS, so a
 * `className` of the app's sits above it. It leaves the page while closed, unless `keepMounted`.
 */
export function PopoverContent<Payload = unknown>(props: PopoverContentProps<Payload>) {
  return <PopoverPanel<Payload> name="popover" {...withLook('popover-content', props)} />;
}

type PopoverPanelProps<Payload> = Omit<
  PopoverContentProps<Payload>,
  keyof Look<'popover-content'>
> & {
  /** Whose panel it is: its slot is `<name>-content`, named by the `<name>-title` in it. */
  name: 'popover' | 'tour';
  /** Whether it hears Escape and a press outside; not when its owner does (a tour's step). */
  dismissible?: boolean | undefined;
};

/** What PopoverContent does, for a popup of another component with a slot and a look of its own (a tour's step). */
export function PopoverPanel<Payload = unknown>({
  name,
  dismissible = true,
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
}: PopoverPanelProps<Payload>) {
  const { popup, context } = usePopover(undefined);
  const id = useId();
  const [node, setNode] = useState<HTMLElement | null>(null);
  const open = useStore(popup.store, (state) => state.open);
  const payload = useStore(popup.store, (state) => state.payload) as Payload | undefined;
  const phase = usePopupPhase(popup, open, node);
  const contentId = `${context?.id ?? id}-content`;

  useLayoutEffect(() => connectContent(popup, node), [popup, node]);

  usePlacement(popup, node, phase, anchor, {
    side,
    align,
    sideOffset,
    alignOffset,
    collisionPadding,
    arrowPadding,
  });

  // Named by its title, or by the trigger without one, and described by its description.
  useLayoutEffect(() => {
    if (!node || phase === 'closed') {
      return;
    }

    const title = partOf(node, `${name}-title`, `${contentId}-title`);
    const description = partOf(node, `${name}-description`, `${contentId}-description`);

    if (props['aria-label'] === undefined && props['aria-labelledby'] === undefined) {
      const label = title?.id || popup.store.get().trigger?.id;

      if (label) {
        node.setAttribute('aria-labelledby', label);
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

  // With no trigger to give focus back to, it goes where it was: also when the panel leaves the page open.
  const before = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => {
    if (!node || !open) {
      return undefined;
    }

    const page = node.ownerDocument;

    if (page.activeElement instanceof HTMLElement && !node.contains(page.activeElement)) {
      before.current = page.activeElement;
    }

    return () => {
      const held = node.contains(page.activeElement);

      queueMicrotask(() => {
        if (held && !node.isConnected && page.activeElement === page.body) {
          returnFocus(popup.store.get().trigger ?? before.current);
        }
      });
    };
  }, [node, open, popup]);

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

      returnFocus(targetOf(finalFocus, node) ?? state.trigger ?? first ?? before.current);
    }
  }, [node, phase, popup, initialFocus, finalFocus]);

  useDismissal(popup, open && dismissible, node);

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
    'data-slot': `${name}-content`,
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

export type PopoverCloseButtonProps = Loose<PartProps<'button'>> & {
  /** What the × is called for a screen reader: "Close" by default. */
  'aria-label'?: string | undefined;
};

/**
 * The × in the popover's top end corner, which closes it. Write it last in the content: it
 * sits in the corner, and the focus goes to what comes first. Its `data-slot` is
 * `popover-close-button`, and its look is the app's CSS, the × too, on an empty
 * `popover-close-icon`; children replace that (an icon or a word of one's own).
 */
export function PopoverCloseButton({
  'aria-label': label = 'Close',
  children,
  ...props
}: PopoverCloseButtonProps) {
  return (
    <PopoverClose
      data-close-button=""
      aria-label={label}
      {...props}
      data-slot="popover-close-button"
    >
      {children ?? <span data-slot="popover-close-icon" aria-hidden />}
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
