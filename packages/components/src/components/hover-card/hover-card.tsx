'use client';

import { isFocusFromKeyboard } from '@ui-sdk/core';
import { mergeProps, renderElement } from '@ui-sdk/react/primitive';
import type { PartProps } from '@ui-sdk/react/primitive';
import { createContext, use, useEffect, useLayoutEffect, useState } from 'react';
import type { FocusEvent, PointerEvent, ReactNode } from 'react';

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
  inside,
  isFocusReturned,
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

export type HoverCardOpenChangeReason =
  | 'trigger-hover'
  | 'trigger-focus'
  | 'focus-out'
  | 'escape-key'
  | 'outside-press'
  | 'anchor-hidden'
  | 'imperative';

/** Opens, closes and reads a card from anywhere, and connects triggers outside it (`payload`). */
export type HoverCardController<Payload = unknown> = PopupController<
  Payload,
  HoverCardOpenChangeReason
>;

export function createHoverCardController<Payload = unknown>(): HoverCardController<Payload> {
  return createPopupController<Payload, HoverCardOpenChangeReason>();
}

export type HoverCardProps = {
  /** Whether it is open: pass it to control the card. */
  open?: boolean | undefined;
  defaultOpen?: boolean | undefined;
  /** Runs when it wants to open or close: `details.reason` says why, `details.cancel()` stops it. */
  onOpenChange?:
    | ((open: boolean, details: ChangeDetails<HoverCardOpenChangeReason>) => void)
    | undefined;
  /** Runs once it has finished opening or closing, after its animation. */
  onOpenChangeComplete?: ((open: boolean) => void) | undefined;
  /** How long the pointer rests on the link, or keyboard focus stays on it, before it opens: 600 ms. */
  delay?: number | undefined;
  /** How long it stays once the pointer leaves the link and the card: 300 ms. */
  closeDelay?: number | undefined;
  /** Keeps it closed; the trigger stays a link. */
  disabled?: boolean | undefined;
  controller?: AnyPopupController | undefined;
  children?: ReactNode;
};

const HoverCardContext = createContext<Popup | null>(null);

const DELAY = 600;
const CLOSE_DELAY = 300;

/** Time the pointer has to cross from the link onto the card, however short the `closeDelay`. */
const CROSSING = 100;

/** The cards open by hover: one at a time, but for a card opened from inside another. */
const hovered = new Set<Popup>();

function closeOthers(popup: Popup, trigger: HTMLElement, event: Event) {
  for (const other of hovered) {
    if (
      other !== popup &&
      other.store.get().reason === 'trigger-hover' &&
      !other.content?.contains(trigger) &&
      !holdsFocus(other)
    ) {
      stopWaiting(other);
      changePopup(other, false, { reason: 'trigger-hover', event });
    }
  }
}

/** Whether focus is in the card: the pointer leaving doesn't take it from under the person. */
function holdsFocus({ content }: Popup) {
  return content !== null && content.contains(content.ownerDocument.activeElement);
}

/** The pointer left the link or the card: a card open by hover closes after its delay. */
function leave(popup: Popup, event: Event) {
  const { open, reason } = popup.store.get();

  if (!open || reason !== 'trigger-hover') {
    return;
  }

  wait(
    popup,
    () => {
      if (!holdsFocus(popup)) {
        changePopup(popup, false, { reason: 'trigger-hover', event });
      }
    },
    Math.max(popup.root?.closeDelay ?? CLOSE_DELAY, CROSSING),
  );
}

/**
 * A preview of what a link points to, opened when the pointer rests on the link or keyboard focus
 * stays on it. The trigger is the link itself, an `<a>` with an `href`, and a press follows it;
 * everything in the card must also be on the page it goes to, since a touch screen shows no card.
 * On the browser's popover, with no ui-sdk part behind it: the content is the card, in place next
 * to its link and shown in the browser's top layer, without a portal or a positioner. It closes on
 * Escape, a press outside, focus leaving it, or the pointer leaving both the link and the card.
 *
 * ```tsx
 * <HoverCard>
 *   <HoverCardTrigger href="/people/42">Maria Popescu</HoverCardTrigger>
 *   <HoverCardContent>…</HoverCardContent>
 * </HoverCard>
 * ```
 *
 * One card for many links (the authors of a feed): a `controller` from
 * `createHoverCardController()` on the HoverCard and on each HoverCardTrigger, which passes its
 * `payload`, and content of a function of it, `{({ payload }) => …}`.
 */
export function HoverCard({
  open,
  defaultOpen = false,
  onOpenChange,
  onOpenChangeComplete,
  delay = DELAY,
  closeDelay = CLOSE_DELAY,
  disabled = false,
  controller,
  children,
}: HoverCardProps) {
  const [own] = useState(() => {
    const created = createHoverCardController();

    if (defaultOpen) {
      created.setOpen(true);
    }

    return created;
  });

  const popup = popupOf(controller ?? own);

  useLayoutEffect(() => {
    connectRoot(popup, {
      disabled,
      controlled: open !== undefined,
      onOpenChange,
      onOpenChangeComplete,
      delay,
      closeDelay,
    });

    if (open !== undefined) {
      applyOpen(popup, open);
    } else if (disabled) {
      // A card disabled while open closes.
      applyOpen(popup, false);
    }
  });

  useEffect(
    () => () => {
      stopWaiting(popup);
      connectRoot(popup, null);
    },
    [popup],
  );

  return <HoverCardContext value={popup}>{children}</HoverCardContext>;
}

/** What `className`, `style`, `render` and children of a function read on a trigger. */
export type HoverCardTriggerState = { open: boolean };

export type HoverCardTriggerProps = Loose<PartProps<'a', HoverCardTriggerState>> & {
  /** Data for the content to show when this trigger opens the card: the person it links to. */
  payload?: unknown;
  /** Connects a link outside the HoverCard, one per item, to the card with this controller. */
  controller?: AnyPopupController | undefined;
};

/** The link the card previews: an `a`, or the element `render` gives (a router's Link). */
export function HoverCardTrigger({ payload, controller, render, ...props }: HoverCardTriggerProps) {
  const own = use(HoverCardContext);
  const popup = controller ? popupOf(controller) : own;

  if (!popup) {
    throw new Error('A HoverCardTrigger sits in a HoverCard, or takes its controller.');
  }

  const [node, setNode] = useState<HTMLElement | null>(null);
  const active = useStore(popup.store, (state) => state.open && state.trigger === node);

  useLayoutEffect(() => connectTrigger(popup, node), [popup, node]);

  // It starts to follow the keyboard and the pointer on its first call: before the first Tab.
  useEffect(() => {
    isFocusFromKeyboard();
  }, []);

  const parts = {
    'data-open': active ? '' : undefined,
    'data-closed': active ? undefined : '',
    'data-slot': 'hover-card-trigger',
    onPointerEnter: (event: PointerEvent) => {
      // A tap only follows the link: touch screens have no hover.
      if (event.pointerType === 'touch' || !node) {
        return;
      }

      const native = event.nativeEvent;

      stopWaiting(popup);

      if (active) {
        return;
      }

      const show = () => {
        closeOthers(popup, node, native);

        const reason = 'trigger-hover';

        if (changePopup(popup, true, { reason, event: native, trigger: node, payload })) {
          hovered.add(popup);
        }
      };

      // Open from another link, it moves to this one at once.
      if (popup.store.get().open) {
        show();
      } else {
        wait(popup, show, popup.root?.delay ?? DELAY);
      }
    },
    onPointerLeave: (event: PointerEvent) => {
      if (event.pointerType !== 'touch') {
        stopWaiting(popup);
        leave(popup, event.nativeEvent);
      }
    },
    onFocus: (event: FocusEvent<HTMLElement>) => {
      // Keyboard focus only: a press that focuses the link follows it, and focus a popup gives
      // back as it closes opens nothing.
      if (!node || isFocusReturned() || !isFocusFromKeyboard()) {
        return;
      }

      const native = event.nativeEvent;
      const reason = 'trigger-focus';

      stopWaiting(popup);

      if (active) {
        holdPopup(popup, reason, native);

        return;
      }

      const show = () => {
        if (node.contains(node.ownerDocument.activeElement)) {
          changePopup(popup, true, { reason, event: native, trigger: node, payload });
        }
      };

      if (popup.store.get().open) {
        show();
      } else {
        wait(popup, show, popup.root?.delay ?? DELAY);
      }
    },
    onBlur: (event: FocusEvent) => {
      const { open, reason } = popup.store.get();

      if (!open) {
        stopWaiting(popup);
      } else if (reason !== 'trigger-hover' && !inside(popup, event.relatedTarget)) {
        changePopup(popup, false, { reason: 'focus-out', event: event.nativeEvent });
      }
    },
  };

  return renderElement('a', mergeProps(parts, props, { ref: setNode }), render, { open: active });
}

/** What `className`, `style` and children of a function read on the card. */
export type HoverCardContentState<Payload = unknown> = {
  open: boolean;
  payload: Payload | undefined;
};

export type HoverCardContentProps<Payload = unknown> = Loose<
  PartProps<'div', HoverCardContentState<Payload>>
> &
  Look<'hover-card-content'> & {
    /** Which side of the link it opens on, flipped when there's no room: bottom by default. */
    side?: PopupSide | undefined;
    align?: PopupAlign | undefined;
    /** The gap to the link, in pixels: 8 by default. */
    sideOffset?: number | undefined;
    alignOffset?: number | undefined;
    /** Room kept from the viewport's edges, in pixels: 8 by default. */
    collisionPadding?: number | undefined;
    arrowPadding?: number | undefined;
    /** What it stands against instead of its link: an element, a selector, a point, a box. */
    anchor?: PopupAnchor | null | undefined;
    /** Stays in the page, hidden, while closed, so its content keeps its state. */
    keepMounted?: boolean | undefined;
  };

/**
 * The card: 8px off the link, 8px clear of the viewport edges. Placement props (side,
 * align, sideOffset) and `className` go to it; its children can be a function of its
 * state, which carries a shared card's `payload`. It leaves the page while closed, unless
 * `keepMounted`.
 */
export function HoverCardContent<Payload = unknown>({
  side = 'bottom',
  align = 'center',
  sideOffset = 8,
  alignOffset = 0,
  collisionPadding = 8,
  arrowPadding = 10,
  anchor,
  keepMounted = false,
  render,
  style,
  ...props
}: HoverCardContentProps<Payload>) {
  const popup = use(HoverCardContext);

  if (!popup) {
    throw new Error('A HoverCardContent sits in a HoverCard.');
  }

  const [node, setNode] = useState<HTMLElement | null>(null);
  const open = useStore(popup.store, (state) => state.open);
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

  useEffect(() => {
    if (!open) {
      return undefined;
    }

    return () => {
      hovered.delete(popup);
    };
  }, [open, popup]);

  // Focus that was in the card goes back to its link as it closes, which doesn't open it again.
  useLayoutEffect(() => {
    if (phase === 'ending' && holdsFocus(popup)) {
      const [first] = popup.triggers;

      returnFocus(popup.store.get().trigger ?? first);
    }
  }, [phase, popup]);

  const closed = phase === 'closed';

  if (closed && !open && !keepMounted) {
    return null;
  }

  const own = {
    popover: 'manual',
    hidden: closed || undefined,
    ...phaseAttributes(open, phase),
    'data-slot': 'hover-card-content',
    // Focus leaving for somewhere else on the page closes it; the window losing it doesn't.
    onBlur: (event: FocusEvent) => {
      const next = event.relatedTarget;

      if (next instanceof Node && !inside(popup, next)) {
        changePopup(popup, false, { reason: 'focus-out', event: event.nativeEvent });
      }
    },
    // The pointer on the card keeps it open; leaving it closes it as leaving the link does.
    onPointerEnter: () => stopWaiting(popup),
    onPointerLeave: (event: PointerEvent) => {
      if (event.pointerType !== 'touch') {
        leave(popup, event.nativeEvent);
      }
    },
  };

  return renderElement(
    'div',
    mergeProps(own, withLook('hover-card-content', props), {
      ref: setNode,
      // A class that sets `display` doesn't show it while closed.
      style: (state: HoverCardContentState<Payload>) => ({
        ...(typeof style === 'function' ? style(state) : style),
        ...(closed ? { display: 'none' } : {}),
      }),
    }),
    render,
    { open, payload },
  );
}
