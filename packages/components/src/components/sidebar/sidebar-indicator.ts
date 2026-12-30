/*
 * What SidebarIndicator does without React: keeps its element over the current page's item, and
 * says how it got there, so the look animates a move to another item and nothing else.
 */

/** The item's box in the indicator's parent, written on the indicator for its look to read. */
const BOX = {
  top: '--active-item-top',
  left: '--active-item-left',
  width: '--active-item-width',
  height: '--active-item-height',
} as const;

export interface FollowItemOptions {
  /** The item to stand over: the current page's, or its parent while that one is hidden. */
  item: () => HTMLElement | undefined;
  /** The icon strip shows: folding to it moves everything at once, so the indicator doesn't glide. */
  strip: () => boolean;
  /** Calls back when the item may be another one, or stand elsewhere. */
  subscribe: (listener: () => void) => () => void;
}

/** The transitions the look runs on the element itself: an app's endless animation isn't one. */
function transitionsOf(el: HTMLElement) {
  return el.getAnimations().filter((animation) => animation instanceof CSSTransition);
}

/**
 * Keeps `el` over the item, inside `el`'s parent, which scrolls with both. An item in another
 * parent (the footer's, for the content's indicator) hides it.
 *
 * - `data-visible` on the indicator while it stands over an item.
 * - `data-motion` on it while it moves: `slide` to another item, `fade` as it comes or goes.
 *   Without it the box follows at once: the first time, and as a list opens or the sidebar folds.
 * - `data-indicated` on the item under it, which leaves its own background to the indicator. Until
 *   then, in the server's HTML too, the item draws itself.
 */
export function followItem(el: HTMLElement, { item, strip, subscribe }: FollowItemOptions) {
  let active = true;
  let queued = false;
  let placed = false;
  let folded = strip();
  let under: HTMLElement | undefined;
  let turn = 0;

  /** Takes `data-motion` off once the look's transitions are over; at once where it has none. */
  async function rest() {
    turn += 1;

    const mine = turn;

    // A box that changed on the way starts its transitions again, so they are asked for again.
    for (let running = transitionsOf(el); running.length > 0; running = transitionsOf(el)) {
      await Promise.allSettled(running.map((animation) => animation.finished));

      if (turn !== mine) {
        return;
      }
    }

    el.removeAttribute('data-motion');
  }

  function move(motion: 'slide' | 'fade' | undefined, write: () => void) {
    if (motion) {
      el.setAttribute('data-motion', motion);
    } else {
      turn += 1;
      el.removeAttribute('data-motion');
    }

    write();

    if (motion) {
      void rest();
    }
  }

  function place() {
    const parent = el.parentElement;

    // Not drawn (a phone's width before the drawer takes over): it is placed once it is.
    if (!active || !parent || parent.getClientRects().length === 0) {
      return;
    }

    const found = item();
    const next = found && parent.contains(found) ? found : undefined;
    const folds = strip() !== folded;

    folded = strip();

    if (next !== under) {
      under?.removeAttribute('data-indicated');
    }

    if (!next) {
      if (under) {
        // It goes from where it stands.
        move('fade', () => el.removeAttribute('data-visible'));
      }

      under = undefined;
      placed = true;
      return;
    }

    const outer = parent.getBoundingClientRect();
    const inner = next.getBoundingClientRect();

    const box = {
      top: inner.top - outer.top - parent.clientTop + parent.scrollTop,
      left: inner.left - outer.left - parent.clientLeft + parent.scrollLeft,
      width: inner.width,
      height: inner.height,
    };

    const write = () => {
      for (const side of ['top', 'left', 'width', 'height'] as const) {
        el.style.setProperty(BOX[side], `${box[side]}px`);
      }

      el.setAttribute('data-visible', '');
      next.setAttribute('data-indicated', '');
    };

    if (next === under) {
      // The same item elsewhere: on the way to it, the transition goes on to its new place.
      write();
    } else {
      move(placed && !folds ? (under ? 'slide' : 'fade') : undefined, write);
    }

    under = next;
    placed = true;
  }

  const sizes = new ResizeObserver(place);

  /*
   * What moves an item without a change of its own size: whatever stands over it in the parent
   * grows (a section, a list of sub-items that opens).
   */
  function watch() {
    const parent = el.parentElement;

    sizes.disconnect();

    if (!parent) {
      return;
    }

    sizes.observe(parent);

    for (const part of [
      ...parent.children,
      ...parent.querySelectorAll('[data-slot=sidebar-nav-panel]'),
    ]) {
      if (part !== el) {
        sizes.observe(part);
      }
    }

    if (under) {
      sizes.observe(under);
    }
  }

  // Once for everything that changed together, before the paint.
  function update() {
    if (queued) {
      return;
    }

    queued = true;

    queueMicrotask(() => {
      queued = false;

      if (active) {
        place();
        watch();
      }
    });
  }

  const children = new MutationObserver(update);

  if (el.parentElement) {
    children.observe(el.parentElement, { childList: true });
  }

  const unsubscribe = subscribe(update);

  update();

  return () => {
    active = false;
    turn += 1;
    unsubscribe();
    children.disconnect();
    sizes.disconnect();
    under?.removeAttribute('data-indicated');
  };
}
