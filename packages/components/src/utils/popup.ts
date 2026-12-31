/*
 * What the kit's own popups (Tooltip, Popover, HoverCard) share without ui-sdk: a controller whose state
 * the root, its content and every trigger read through a store, the layers that hear Escape and
 * a press outside, and the motion between open and closed. The popup itself is the browser's:
 * `popover="manual"` and `showPopover()`, so it stands in the top layer, in place next to its
 * trigger; the kit decides when it opens and closes, so it can say why, and an app can cancel.
 */
import { useEffect, useLayoutEffect, useState } from 'react';

import { follow } from './place.js';
import type { PlaceOptions, PopupAnchor } from './place.js';
import { createChange, createStore, useStore } from './store.js';
import type { ChangeDetails, Store } from './store.js';

export type PopupChangeOptions<Reason extends string> = {
  reason?: Reason | undefined;
  event?: Event | undefined;
};

export type PopupOpenOptions<Reason extends string, Payload> = PopupChangeOptions<Reason> & {
  /** What the content shows this time, as a trigger's `payload` gives it. */
  payload?: Payload | undefined;
  /** What it stands against this time, instead of its trigger. */
  anchor?: PopupAnchor | undefined;
};

/** How an `open()` ended: why it closed, and the value `close({ returnValue })` gave. */
export type PopupResult<Reason extends string> = {
  reason: Reason | 'unmount';
  event: Event | undefined;
  returnValue: unknown;
};

/** Opens, closes and reads a popup from anywhere, and connects triggers outside it. */
export interface PopupController<Payload, Reason extends string> {
  /** Whether it is open: false as soon as it starts closing. */
  isOpen: () => boolean;
  /** Opens or closes it; false when the change was canceled or changed nothing. */
  setOpen: (open: boolean, options?: PopupChangeOptions<Reason>) => boolean;
  /** Opens it, and resolves once it closes, with why: exactly once, never rejecting. */
  open: (options?: PopupOpenOptions<Reason, Payload>) => Promise<PopupResult<Reason>>;
  /** Closes it; `returnValue` goes to the promise `open()` returned. */
  close: (options?: PopupChangeOptions<Reason> & { returnValue?: unknown }) => boolean;
  toggle: (options?: PopupChangeOptions<Reason>) => boolean;
  /** The payload of the last open. */
  getPayload: () => Payload | undefined;
  /** Moves focus to the trigger that opened it last, or the first trigger. */
  focus: () => void;
}

/** Any controller, whatever its payload: what a root or a trigger outside it is connected by. */
export type AnyPopupController = Pick<PopupController<never, never>, 'isOpen' | 'focus'>;

export type PopupState = {
  open: boolean;
  payload: unknown;
  anchor: PopupAnchor | undefined;
  /** The trigger it opened from last, which it stands against and gives focus back to. */
  trigger: HTMLElement | null;
  reason: string;
  event: Event | undefined;
  /** Opened at once, its motion skipped: a tooltip after another one. */
  instant: boolean;
};

/** What the root tells the controller while it is on the page. */
export type PopupRoot = {
  disabled: boolean;
  controlled: boolean;
  onOpenChange: ((open: boolean, details: ChangeDetails<never>) => void) | undefined;
  /** Runs after the motion, by the content (`usePopupPhase`). */
  onOpenChangeComplete: ((open: boolean) => void) | undefined;
  /** A hover card's delays, which its links outside it read too. */
  delay?: number | undefined;
  closeDelay?: number | undefined;
};

export type Popup = {
  store: Store<PopupState>;
  triggers: Set<HTMLElement>;
  root: PopupRoot | null;
  content: HTMLElement | null;
  waiters: Array<(result: PopupResult<string>) => void>;
  /** The hover delay running, open or close. */
  timer: ReturnType<typeof setTimeout> | undefined;
};

type ChangeInput = {
  reason: string;
  event?: Event | undefined;
  payload?: unknown;
  anchor?: PopupAnchor | undefined;
  trigger?: HTMLElement | null | undefined;
  instant?: boolean | undefined;
  returnValue?: unknown;
};

const popups = new WeakMap<object, Popup>();

export function createPopupController<Payload, Reason extends string>(): PopupController<
  Payload,
  Reason
> {
  const popup: Popup = {
    store: createStore<PopupState>({
      open: false,
      payload: undefined,
      anchor: undefined,
      trigger: null,
      reason: 'imperative',
      event: undefined,
      instant: false,
    }),
    triggers: new Set(),
    root: null,
    content: null,
    waiters: [],
    timer: undefined,
  };

  const controller: PopupController<Payload, Reason> = {
    isOpen: () => popup.store.get().open,
    setOpen: (open, options = {}) =>
      changePopup(popup, open, { reason: options.reason ?? 'imperative', event: options.event }),
    open: (options = {}) =>
      new Promise((resolve) => {
        const opened = changePopup(popup, true, {
          reason: options.reason ?? 'imperative',
          event: options.event,
          payload: options.payload,
          anchor: options.anchor,
        });

        if (!opened && !popup.store.get().open) {
          resolve({
            reason: options.reason ?? ('imperative' as Reason),
            event: options.event,
            returnValue: undefined,
          });

          return;
        }

        popup.waiters.push(resolve as (result: PopupResult<string>) => void);
      }),
    close: (options = {}) =>
      changePopup(popup, false, {
        reason: options.reason ?? 'imperative',
        event: options.event,
        returnValue: options.returnValue,
      }),
    toggle: (options = {}) =>
      changePopup(popup, !popup.store.get().open, {
        reason: options.reason ?? 'imperative',
        event: options.event,
      }),
    getPayload: () => popup.store.get().payload as Payload | undefined,
    focus: () => {
      const [first] = popup.triggers;

      returnFocus(popup.store.get().trigger ?? first);
    },
  };

  popups.set(controller, popup);

  return controller;
}

export function popupOf(controller: object): Popup {
  const popup = popups.get(controller);

  if (!popup) {
    throw new Error(
      'A popup controller comes from createTooltipController, createPopoverController or createHoverCardController.',
    );
  }

  return popup;
}

/**
 * Asks the root, then opens or closes: `onOpenChange` hears it first and may cancel it, and a
 * controlled root keeps its `open` until the app passes another. A trigger that opens it while
 * it is open takes it over, with its own payload, and that is no change of `open`.
 */
export function changePopup(popup: Popup, open: boolean, input: ChangeInput): boolean {
  const state = popup.store.get();
  const root = popup.root;

  if (open && root?.disabled) {
    return false;
  }

  const trigger = input.trigger === undefined ? state.trigger : input.trigger;
  const payload = open ? input.payload : state.payload;
  const anchor = open ? input.anchor : state.anchor;

  if (open === state.open) {
    if (
      !open ||
      (trigger === state.trigger && payload === state.payload && anchor === state.anchor)
    ) {
      return false;
    }

    popup.store.set({
      ...state,
      trigger,
      payload,
      anchor,
      reason: input.reason,
      event: input.event,
    });

    return true;
  }

  const details = createChange(input.reason, input.event);

  root?.onOpenChange?.(open, details as unknown as ChangeDetails<never>);

  if (details.isCanceled) {
    return false;
  }

  popup.store.set({
    open: root?.controlled ? state.open : open,
    payload,
    anchor,
    trigger: open ? standingAt(popup, trigger, anchor) : trigger,
    reason: input.reason,
    event: input.event,
    instant: open ? Boolean(input.instant) : state.instant,
  });

  if (!open) {
    settle(popup, { reason: input.reason, event: input.event, returnValue: input.returnValue });
  }

  return true;
}

/**
 * An open popup has another reason to stay: opened by hover, it is pressed or focused, and the
 * pointer leaving no longer closes it. No change of `open`, so the root doesn't hear it.
 */
export function holdPopup(popup: Popup, reason: string, event: Event | undefined) {
  popup.store.set({ ...popup.store.get(), reason, event });
}

/**
 * The trigger an open popup stands against when none opened it (`defaultOpen`, `open`, a
 * controller): its first one, which then says it is open and closes it when pressed. None while
 * it has an anchor of its own, or no trigger is on the page yet: `connectTrigger` sets it then.
 */
function standingAt(
  popup: Popup,
  trigger: HTMLElement | null,
  anchor: PopupAnchor | undefined,
): HTMLElement | null {
  // One that left the page since it last opened the popup is no place to stand.
  if (trigger && popup.triggers.has(trigger)) {
    return trigger;
  }

  const [first] = popup.triggers;

  return anchor === undefined ? (first ?? null) : null;
}

/** A controlled root's `open`, as the app passes it. */
export function applyOpen(popup: Popup, open: boolean) {
  const state = popup.store.get();

  if (open === state.open) {
    return;
  }

  popup.store.set({
    ...state,
    open,
    trigger: open ? standingAt(popup, state.trigger, state.anchor) : state.trigger,
  });

  if (!open) {
    settle(popup, { reason: 'imperative', event: undefined, returnValue: undefined });
  }
}

/** The root comes onto the page, changes its props, or leaves it (`null`). */
export function connectRoot(popup: Popup, root: PopupRoot | null) {
  popup.root = root;

  if (root === null) {
    settle(popup, { reason: 'unmount', event: undefined, returnValue: undefined });
  }
}

/** The popup's element, while it is on the page; returns what disconnects it. */
export function connectContent(popup: Popup, node: HTMLElement | null): () => void {
  popup.content = node;

  return () => {
    if (popup.content === node) {
      popup.content = null;
    }
  };
}

/**
 * A trigger, while it is on the page: a press on it is no press outside. A popup open before any
 * trigger was there (`defaultOpen`) stands against the first that comes.
 */
export function connectTrigger(popup: Popup, node: HTMLElement | null): () => void {
  if (node === null) {
    return () => {};
  }

  popup.triggers.add(node);

  const state = popup.store.get();

  if (state.open && state.trigger === null && state.anchor === undefined) {
    popup.store.set({ ...state, trigger: node });
  }

  return () => {
    popup.triggers.delete(node);
  };
}

/** Runs `then` after `ms`, in place of the hover delay running: one per popup. */
export function wait(popup: Popup, then: () => void, ms: number) {
  clearTimeout(popup.timer);
  popup.timer = setTimeout(then, ms);
}

/** Stops the hover delay running. */
export function stopWaiting(popup: Popup) {
  clearTimeout(popup.timer);
}

/** Resolves every `open()` still waiting: the popup closed, or left the page. */
export function settle(popup: Popup, result: PopupResult<string>) {
  const waiting = popup.waiters.splice(0);

  for (const resolve of waiting) {
    resolve(result);
  }
}

/** Whether the node is the popup's or one of its triggers'. */
export function inside(popup: Popup, node: Node | null): boolean {
  if (node === null) {
    return false;
  }

  if (popup.content?.contains(node)) {
    return true;
  }

  for (const trigger of popup.triggers) {
    if (trigger.contains(node)) {
      return true;
    }
  }

  return false;
}

/*
 * The open popups of the kit's own, the last opened on top. Escape closes the top one, and a
 * press closes every one it lands outside of, from the top down to the first it lands in: a
 * popup opened from inside another one is inside it in the DOM, since both render in place.
 * Both listen on the window while capturing, before ui-sdk's layers (on the document, bubbling),
 * so a popup of ours inside a ui-sdk dialog takes Escape first and the dialog stays open: it
 * hears Escape already handled. A ui-sdk popup open inside one of ours (a select in a popover)
 * takes it first in turn.
 */
type Layer = {
  popup: Popup;
  escape: (event: KeyboardEvent) => void;
  outside: (event: PointerEvent) => void;
};

const layers: Layer[] = [];

/** A popup of ui-sdk's, or a dialog, open inside this one: it hears Escape before this one. */
const nestedOpen = ':is(:popover-open, dialog[open]):not([data-ending-style])';

function onKeyDown(event: KeyboardEvent) {
  const top = layers.at(-1);

  if (!top || event.key !== 'Escape' || event.defaultPrevented || event.isComposing) {
    return;
  }

  if (top.popup.content?.querySelector(nestedOpen)) {
    return;
  }

  event.preventDefault();
  top.escape(event);
}

function onPointerDown(event: PointerEvent) {
  const target = event.composedPath()[0];
  const root = (target instanceof Node ? target.ownerDocument : null)?.documentElement;

  // A press on the page's own scrollbar is no press on the page.
  if (root && target === root && event.clientX >= root.clientWidth) {
    return;
  }

  for (const layer of layers.toReversed()) {
    if (target instanceof Node && inside(layer.popup, target)) {
      return;
    }

    layer.outside(event);
  }
}

/** Puts an open popup on top of the others; returns what takes it off. */
function pushLayer(layer: Layer, view: Window): () => void {
  if (layers.length === 0) {
    view.addEventListener('keydown', onKeyDown, true);
    view.addEventListener('pointerdown', onPointerDown, true);
  }

  layers.push(layer);

  return () => {
    const at = layers.indexOf(layer);

    if (at !== -1) {
      layers.splice(at, 1);
    }

    if (layers.length === 0) {
      view.removeEventListener('keydown', onKeyDown, true);
      view.removeEventListener('pointerdown', onPointerDown, true);
    }
  };
}

/**
 * The popup's way between open and closed: `starting` for its first frame (its CSS sets the state
 * it animates from by `data-starting-style`), `open`, `ending` while its CSS animates it out
 * (`data-ending-style`), and `closed` once every animation on it has finished.
 */
export type PopupPhase = 'starting' | 'open' | 'ending' | 'closed';

export function usePopupPhase(popup: Popup, open: boolean, node: HTMLElement | null): PopupPhase {
  const [phase, setPhase] = useState<PopupPhase>(open ? 'open' : 'closed');
  const [was, setWas] = useState(open);

  if (open !== was) {
    setWas(open);
    setPhase(open ? 'starting' : phase === 'closed' ? 'closed' : 'ending');
  }

  // Shown in the top layer before the first paint, hidden once it has animated out.
  useLayoutEffect(() => {
    // Outside the page (a container the app hasn't attached, or has taken out) it can't be shown.
    if (!node?.isConnected || !('showPopover' in node)) {
      return;
    }

    const shown = node.matches(':popover-open');

    if (phase !== 'closed' && !shown) {
      node.showPopover();
    } else if (phase === 'closed' && shown) {
      node.hidePopover();
    }
  }, [node, phase]);

  useEffect(() => {
    if (phase === 'starting') {
      // The placement read its size with the starting style on: the next frame animates from it.
      const frame = requestAnimationFrame(() => setPhase('open'));

      return () => cancelAnimationFrame(frame);
    }

    if (phase === 'open' || phase === 'ending') {
      return afterMotion(node, () => {
        if (phase === 'ending') {
          setPhase('closed');
        }

        // Read now, not in the render, where the React Compiler would keep the first one read.
        popup.root?.onOpenChangeComplete?.(phase === 'open');
      });
    }

    return undefined;
  }, [popup, phase, node]);

  return phase;
}

/** Runs once the animations the element's CSS started (or none) have finished; returns a cancel. */
function afterMotion(node: HTMLElement | null, then: () => void): () => void {
  let live = true;

  const frame = requestAnimationFrame(() => {
    const running = node?.getAnimations?.() ?? [];

    void Promise.allSettled(running.map((animation) => animation.finished)).then(() => {
      if (live) {
        then();
      }
    });
  });

  return () => {
    live = false;
    cancelAnimationFrame(frame);
  };
}

/** What a popup's state gives its element: the attributes its CSS reads while it moves. */
export function phaseAttributes(open: boolean, phase: PopupPhase) {
  return {
    'data-open': open ? '' : undefined,
    'data-closed': open ? undefined : '',
    'data-starting-style': phase === 'starting' ? '' : undefined,
    'data-ending-style': phase === 'ending' ? '' : undefined,
  };
}

/**
 * Keeps the popup placed for as long as it shows, against its `anchor`, the one it was opened with,
 * or its trigger; it closes once that no longer renders.
 */
export function usePlacement(
  popup: Popup,
  node: HTMLElement | null,
  phase: PopupPhase,
  anchor: PopupAnchor | null | undefined,
  { side, align, sideOffset, alignOffset, collisionPadding, arrowPadding }: PlaceOptions,
) {
  const trigger = useStore(popup.store, (state) => state.trigger);

  useLayoutEffect(() => {
    if (!node || phase === 'closed') {
      return undefined;
    }

    return follow(
      node,
      () => anchor ?? popup.store.get().anchor ?? trigger,
      { side, align, sideOffset, alignOffset, collisionPadding, arrowPadding },
      () => changePopup(popup, false, { reason: 'anchor-hidden' }),
    );
  }, [
    node,
    phase,
    popup,
    anchor,
    trigger,
    side,
    align,
    sideOffset,
    alignOffset,
    collisionPadding,
    arrowPadding,
  ]);
}

let returning = false;

/** Focus goes back to where it was as a popup closes: nobody moved it there, so it opens nothing. */
export function returnFocus(element: HTMLElement | null | undefined) {
  returning = true;

  try {
    element?.focus({ preventScroll: true });
  } finally {
    returning = false;
  }
}

/** Whether the focus arriving now is one a popup gives back. */
export function isFocusReturned() {
  return returning;
}

/** While it is open, the popup hears Escape and a press outside. */
export function useDismissal(popup: Popup, open: boolean, node: HTMLElement | null) {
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
}
