'use client';

import { announce } from '@ui-sdk/core';
import { mergeProps, renderElement } from '@ui-sdk/react/primitive';
import type { PartProps } from '@ui-sdk/react/primitive';
import { ariaKeyshortcuts, useShortcutHint } from '@ui-sdk/react/shortcuts';
import { createContext, use, useEffect, useId, useLayoutEffect, useMemo, useState } from 'react';
import type { FocusEvent, MouseEvent, PointerEvent, ReactNode } from 'react';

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
  holdPopup,
  phaseAttributes,
  popupOf,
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

export type TooltipOpenChangeReason =
  | 'trigger-hover'
  | 'trigger-focus'
  | 'trigger-press'
  | 'focus-out'
  | 'escape-key'
  | 'outside-press'
  | 'anchor-hidden'
  | 'imperative';

/** Opens, closes and reads a tooltip from anywhere, and connects triggers outside it (`payload`). */
export type TooltipController<Payload = unknown> = PopupController<
  Payload,
  TooltipOpenChangeReason
>;

export function createTooltipController<Payload = unknown>(): TooltipController<Payload> {
  return createPopupController<Payload, TooltipOpenChangeReason>();
}

export type TooltipProps = {
  /** Whether it is open: pass it to control the tooltip. */
  open?: boolean | undefined;
  defaultOpen?: boolean | undefined;
  /** Runs when it wants to open or close: `details.reason` says why, `details.cancel()` stops it. */
  onOpenChange?:
    | ((open: boolean, details: ChangeDetails<TooltipOpenChangeReason>) => void)
    | undefined;
  /** Runs once it has finished opening or closing, after its animation. */
  onOpenChangeComplete?: ((open: boolean) => void) | undefined;
  /** How long the pointer rests on the trigger before it opens: 600 ms by default. */
  delay?: number | undefined;
  /** How long it stays once the pointer leaves the trigger and the tooltip: 0 by default. */
  closeDelay?: number | undefined;
  /** Keeps it closed; the trigger keeps working. */
  disabled?: boolean | undefined;
  /** Whether pressing the trigger closes it: `false` for a copy button whose tip says "Copied". */
  closeOnPress?: boolean | undefined;
  /**
   * A press opens it and keeps it open once the pointer leaves, and the next one closes it: for a
   * trigger that does nothing else (a chart's point), whose tooltip a touch screen shows this way.
   */
  toggleable?: boolean | undefined;
  /**
   * Whether it names its trigger (`label`) or describes it (`description`). By default it names
   * a trigger that has no name of its own and describes any other.
   */
  type?: 'label' | 'description' | undefined;
  /**
   * The shortcut of what the trigger does (`'mod+s'`), as a hint: a TooltipShortcut shows it and
   * the trigger gets `aria-keyshortcuts`. It doesn't bind the keys (`useShortcut` does).
   */
  shortcut?: string | undefined;
  controller?: AnyPopupController | undefined;
  children?: ReactNode;
};

type TooltipContextValue = {
  popup: Popup;
  id: string;
  type: 'label' | 'description' | undefined;
  shortcut: string | undefined;
  delay: number;
  closeDelay: number;
  closeOnPress: boolean;
  toggleable: boolean;
};

const TooltipContext = createContext<TooltipContextValue | null>(null);

/*
 * Tooltips group without a provider: once one is open, or closed less than 400 ms ago, the next
 * one opens at once (`data-instant`), and one is open at a time, so moving along a toolbar reads
 * as one tooltip that follows the pointer.
 */
const GROUP_WINDOW = 400;

/** Time the pointer has to cross from the trigger onto the tooltip before it closes. */
const CROSSING = 100;

let shown: Popup | null = null;
let closedAt = -Infinity;

function warm() {
  return shown !== null || performance.now() - closedAt < GROUP_WINDOW;
}

/**
 * On the browser's popover, with no ui-sdk part behind it: no provider (tooltips group by
 * themselves: once one is open, the next opens at once) and no portal or positioner. The content
 * is the tooltip itself, in place next to its trigger and shown in the browser's top layer
 * (`popover="manual"`). It is in the page from the start, hidden, and names or describes its
 * trigger: give `type="label"` on the Tooltip when the trigger's own name says the same (an icon
 * button's `aria-label`), or a screen reader hears it twice; a trigger with visible text keeps
 * the default, a description. It opens after `delay` on hover, at once on keyboard focus, and
 * closes on Escape, a press, or the pointer leaving the trigger and the tooltip; a tap on a touch
 * screen only presses the trigger, unless the tooltip is `toggleable`.
 *
 * ```tsx
 * <Tooltip type="label">
 *   <TooltipTrigger render={<Button variant="ghost" tone="neutral" aria-label={label} />}>
 *     <TrashIcon aria-hidden />
 *   </TooltipTrigger>
 *   <TooltipContent>{label}</TooltipContent>
 * </Tooltip>
 * ```
 *
 * An action that can't run now says why in its tooltip: the button stays, disabled and
 * still focusable (`focusableWhenDisabled`, so hover and keyboard focus open the tooltip),
 * and the reason describes it while it is disabled. An icon button keeps its label as the
 * tooltip while it can run. In a menu the reason is the item's `disabledReason` instead.
 *
 * ```tsx
 * <Tooltip type={disabled ? 'description' : 'label'}>
 *   <TooltipTrigger
 *     render={<Button tone="danger" disabled={disabled} focusableWhenDisabled />}
 *     onClick={remove}
 *   >
 *     <Trash2Icon aria-hidden />
 *     Delete
 *   </TooltipTrigger>
 *   {disabled && <TooltipContent>5 people have this role. Give them another one first.</TooltipContent>}
 * </Tooltip>
 * ```
 *
 * One tooltip for many triggers (the items of a strip): a `controller` from
 * `createTooltipController()` on the Tooltip and on each TooltipTrigger, which passes its
 * `payload`, and content of a function of it, `{({ payload }) => payload}`.
 */
export function Tooltip({
  open,
  defaultOpen = false,
  onOpenChange,
  onOpenChangeComplete,
  delay = 600,
  closeDelay = 0,
  disabled = false,
  closeOnPress = true,
  toggleable = false,
  type,
  shortcut,
  controller,
  children,
}: TooltipProps) {
  const [own] = useState(() => {
    const created = createTooltipController();

    if (defaultOpen) {
      created.setOpen(true);
    }

    return created;
  });

  const popup = popupOf(controller ?? own);
  const id = useId();

  useLayoutEffect(() => {
    connectRoot(popup, {
      disabled,
      controlled: open !== undefined,
      onOpenChange,
      onOpenChangeComplete,
    });

    if (open !== undefined) {
      applyOpen(popup, open);
    } else if (disabled) {
      // A tooltip disabled while open closes.
      applyOpen(popup, false);
    }
  });

  useEffect(() => () => connectRoot(popup, null), [popup]);

  const context = useMemo(
    () => ({ popup, id, type, shortcut, delay, closeDelay, closeOnPress, toggleable }),
    [popup, id, type, shortcut, delay, closeDelay, closeOnPress, toggleable],
  );

  return <TooltipContext value={context}>{children}</TooltipContext>;
}

/** What `className`, `style`, `render` and children of a function read on a trigger. */
export type TooltipTriggerState = { open: boolean };

export type TooltipTriggerProps = Loose<PartProps<'button', TooltipTriggerState>> & {
  /** Data for the content to show when this trigger opens the tooltip: the row it belongs to. */
  payload?: unknown;
  /** Connects a trigger outside the Tooltip, one per item, to the tooltip with this controller. */
  controller?: AnyPopupController | undefined;
};

/** A trigger outside a Tooltip, connected by its controller, takes these from the defaults. */
const loose = {
  type: 'description' as const,
  delay: 600,
  closeDelay: 0,
  closeOnPress: true,
  toggleable: false,
};

/** Whether the trigger is named without the tooltip: by its text, a label, or another element. */
function hasName(node: HTMLElement, contentId: string | undefined) {
  const labelledBy = node.getAttribute('aria-labelledby');

  return (
    node.hasAttribute('aria-label') ||
    (labelledBy !== null && labelledBy !== contentId) ||
    node.hasAttribute('title') ||
    (node.textContent ?? '').trim() !== ''
  );
}

/** Whether a toggleable tooltip is open by a press or by focus, which the pointer leaving doesn't end. */
function staysOpen(popup: Popup, toggleable: boolean) {
  const { open, reason } = popup.store.get();

  return toggleable && open && reason !== 'trigger-hover';
}

/** Reads the tooltip out once a press has shown it: the focus stays on the trigger, already read. */
function announceContent(popup: Popup) {
  requestAnimationFrame(() => {
    const text = popup.store.get().open ? popup.content?.innerText : undefined;

    if (text) {
      announce(text.replaceAll(/\s+/g, ' ').trim());
    }
  });
}

/**
 * What opens the tooltip: a button, or the element `render` gives (a Button, another component's
 * trigger). It keeps its own state attributes: it's often a menu's or a popover's trigger too.
 */
export function TooltipTrigger({ payload, controller, render, ...props }: TooltipTriggerProps) {
  const context = use(TooltipContext);
  const popup = controller ? popupOf(controller) : context?.popup;
  const settings = context && (!controller || context.popup === popup) ? context : null;
  const { delay, closeDelay, closeOnPress, toggleable } = settings ?? loose;

  if (!popup) {
    throw new Error('A TooltipTrigger sits in a Tooltip, or takes its controller.');
  }

  const [node, setNode] = useState<HTMLElement | null>(null);
  // Pressed: it stays closed until the pointer leaves the trigger and comes back.
  const [pressed, setPressed] = useState(false);
  const active = useStore(popup.store, (state) => state.open && state.trigger === node);

  useLayoutEffect(() => connectTrigger(popup, node), [popup, node]);

  // A shared tooltip names or describes the trigger it is open from; its own, always.
  const contentId = settings ? `${settings.id}-content` : popup.content?.id;
  const reference = settings || active ? contentId : undefined;
  const type = settings?.type ?? (node && !hasName(node, contentId) ? 'label' : 'description');

  const open = (event: Event, reason: TooltipOpenChangeReason, instant: boolean) => {
    if (!node) {
      return;
    }

    stopWaiting(popup);

    const opened = changePopup(popup, true, { reason, event, trigger: node, payload, instant });

    if (opened && shown !== popup) {
      if (shown) {
        changePopup(shown, false, { reason: 'imperative' });
      }

      shown = popup;
    }
  };

  const close = (event: Event | undefined, reason: TooltipOpenChangeReason) => {
    stopWaiting(popup);
    changePopup(popup, false, { reason, event });
  };

  const own = {
    'aria-labelledby': type === 'label' ? reference : undefined,
    'aria-describedby': type === 'description' ? reference : undefined,
    'aria-keyshortcuts': settings?.shortcut ? ariaKeyshortcuts(settings.shortcut) : undefined,
    onPointerEnter: (event: PointerEvent) => {
      // A tap only presses the trigger: touch screens have no hover.
      if (event.pointerType === 'touch' || pressed) {
        return;
      }

      const native = event.nativeEvent;

      stopWaiting(popup);

      if (warm()) {
        open(native, 'trigger-hover', true);
      } else {
        wait(popup, () => open(native, 'trigger-hover', false), delay);
      }
    },
    onPointerLeave: (event: PointerEvent) => {
      if (event.pointerType === 'touch') {
        return;
      }

      setPressed(false);
      stopWaiting(popup);

      if (staysOpen(popup, toggleable)) {
        return;
      }

      const native = event.nativeEvent;

      // Room to cross onto the tooltip, which keeps it open (TooltipContent).
      wait(popup, () => close(native, 'trigger-hover'), Math.max(closeDelay, CROSSING));
    },
    onFocus: (event: FocusEvent<HTMLElement>) => {
      // Keyboard focus only: a click that focuses the trigger doesn't open it from focus.
      if (event.currentTarget.matches(':focus-visible')) {
        if (toggleable && active) {
          holdPopup(popup, 'trigger-focus', event.nativeEvent);
        } else {
          open(event.nativeEvent, 'trigger-focus', warm());
        }
      }
    },
    onBlur: (event: FocusEvent) => close(event.nativeEvent, 'focus-out'),
    onClick: (event: MouseEvent) => {
      if (toggleable) {
        if (active && staysOpen(popup, toggleable)) {
          close(event.nativeEvent, 'trigger-press');
        } else if (active) {
          stopWaiting(popup);
          holdPopup(popup, 'trigger-press', event.nativeEvent);
        } else {
          open(event.nativeEvent, 'trigger-press', warm());
          announceContent(popup);
        }
      } else if (closeOnPress) {
        setPressed(true);
        close(event.nativeEvent, 'trigger-press');
      }
    },
  };

  return renderElement(
    'button',
    mergeProps({ type: render === undefined ? 'button' : undefined }, own, props, { ref: setNode }),
    render,
    { open: active },
  );
}

/** What `className`, `style` and children of a function read on the tooltip. */
export type TooltipContentState<Payload = unknown> = {
  open: boolean;
  /** Opened at once, after another tooltip: animations can skip. */
  instant: boolean;
  payload: Payload | undefined;
};

export type TooltipContentProps<Payload = unknown> = Loose<
  PartProps<'div', TooltipContentState<Payload>>
> &
  Look<'tooltip-content'> & {
    /** Which side of the trigger it opens on, flipped when there's no room: top by default. */
    side?: PopupSide | undefined;
    align?: PopupAlign | undefined;
    /** The gap to the trigger, in pixels: 6 by default. */
    sideOffset?: number | undefined;
    alignOffset?: number | undefined;
    /** Room kept from the viewport's edges, in pixels: 8 by default. */
    collisionPadding?: number | undefined;
    arrowPadding?: number | undefined;
    /** What it stands against instead of its trigger: an element, a selector, a point, a box. */
    anchor?: PopupAnchor | null | undefined;
  };

/**
 * The tooltip: 6px off the trigger, 8px clear of the viewport edges. Placement props
 * (side, align, sideOffset) and `className` go to it; its children can be a function of
 * its state, which carries a shared tooltip's `payload`. Its look is the app's CSS, so a
 * `className` of the app's sits above it.
 */
export function TooltipContent<Payload = unknown>({
  side = 'top',
  align = 'center',
  sideOffset = 6,
  alignOffset = 0,
  collisionPadding = 8,
  arrowPadding = 8,
  anchor,
  render,
  style,
  ...props
}: TooltipContentProps<Payload>) {
  const context = use(TooltipContext);

  if (!context) {
    throw new Error('A TooltipContent sits in a Tooltip.');
  }

  const { popup, id, closeDelay, toggleable } = context;
  const [node, setNode] = useState<HTMLElement | null>(null);
  const open = useStore(popup.store, (state) => state.open);
  const instant = useStore(popup.store, (state) => state.instant);
  const payload = useStore(popup.store, (state) => state.payload) as Payload | undefined;
  const phase = usePopupPhase(popup, open, node);

  useLayoutEffect(() => connectContent(popup, node), [popup, node]);

  usePlacement(popup, node, phase, anchor, {
    side,
    align,
    sideOffset,
    alignOffset,
    collisionPadding,
    arrowPadding,
  });

  useDismissal(popup, open, node);

  // Closed, or gone from the page, it is no longer the group's open tooltip.
  useEffect(() => {
    if (!open || !node) {
      return undefined;
    }

    return () => {
      if (shown === popup) {
        shown = null;
        closedAt = performance.now();
      }
    };
  }, [open, node, popup]);

  const closed = phase === 'closed';

  const own = {
    id: `${id}-content`,
    role: 'tooltip',
    popover: 'manual',
    hidden: closed || undefined,
    ...phaseAttributes(open, phase),
    'data-instant': instant ? '' : undefined,
    'data-slot': 'tooltip-content',
    // The pointer on the tooltip keeps it open; leaving it closes it as leaving the trigger does.
    onPointerEnter: () => stopWaiting(popup),
    onPointerLeave: (event: PointerEvent) => {
      if (staysOpen(popup, toggleable)) {
        return;
      }

      const native = event.nativeEvent;

      wait(
        popup,
        () => changePopup(popup, false, { reason: 'trigger-hover', event: native }),
        Math.max(closeDelay, CROSSING),
      );
    },
  };

  return renderElement(
    'div',
    mergeProps(own, withLook('tooltip-content', props), {
      ref: setNode,
      // A class that sets `display` doesn't show it while closed.
      style: (state: TooltipContentState<Payload>) => ({
        ...(typeof style === 'function' ? style(state) : style),
        ...(closed ? { display: 'none' } : {}),
      }),
    }),
    render,
    { open, instant, payload },
  );
}

export type TooltipShortcutProps = Loose<PartProps<'kbd', { text: string }>> & {
  /** The keys to show: the Tooltip's `shortcut` by default. */
  shortcut?: string | undefined;
};

/**
 * The keys that do what the trigger does, as the person's keyboard shows them (⌘K, Ctrl+K): put
 * it in the tooltip, after its text. Sighted users only: the trigger's `aria-keyshortcuts` says it.
 */
export function TooltipShortcut({ shortcut, render, ...props }: TooltipShortcutProps) {
  const context = use(TooltipContext);
  const { text } = useShortcutHint(shortcut ?? context?.shortcut ?? '');

  return renderElement(
    'kbd',
    { 'aria-hidden': true, 'data-slot': 'tooltip-shortcut', children: text, ...props },
    render,
    { text },
  );
}
