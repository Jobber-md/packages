/*
 * Where a popup stands against its anchor: on a side of it, flipped to the other side when that
 * has more room, lined up along it and kept clear of the viewport's edges. The popup is in the
 * top layer (`showPopover()`), so it is placed in the viewport, `position: fixed`, whatever its
 * ancestors clip or transform. It writes what ui-sdk's popups wrote, so the kit's CSS reads the
 * same: `data-side` and `data-align` on the popup and its arrow, and `--transform-origin`,
 * `--available-width`, `--available-height`, `--anchor-width`, `--anchor-height` and
 * `--arrow-offset` on the popup. No CSS anchor positioning: Safari before 26 has none, and the
 * side a popup flipped to is what its arrow and its motion read.
 */

/** A side of the anchor; `inline-start` and `inline-end` follow the reading direction. */
export type PopupSide = 'top' | 'bottom' | 'left' | 'right' | 'inline-start' | 'inline-end';

/** How the popup lines up along that side; `start` and `end` follow the reading direction. */
export type PopupAlign = 'start' | 'center' | 'end';

/** What a popup stands against: an element, a CSS selector, a point, or anything with a box. */
export type PopupAnchor =
  | Element
  | string
  | { getBoundingClientRect: () => { top: number; left: number; width: number; height: number } }
  | { x: number; y: number };

export type PlaceOptions = {
  side: PopupSide;
  align: PopupAlign;
  sideOffset: number;
  alignOffset: number;
  collisionPadding: number;
  arrowPadding: number;
};

type Box = { top: number; left: number; width: number; height: number };

type Physical = 'top' | 'bottom' | 'left' | 'right';

const opposite: Record<Physical, Physical> = {
  top: 'bottom',
  bottom: 'top',
  left: 'right',
  right: 'left',
};

/** The anchor's box in the viewport, or null where it no longer renders. */
export function boxOf(anchor: PopupAnchor, root: Document): Box | null {
  const target = typeof anchor === 'string' ? root.querySelector(anchor) : anchor;

  if (target === null) {
    return null;
  }

  if (!('getBoundingClientRect' in target)) {
    return { top: target.y, left: target.x, width: 0, height: 0 };
  }

  if (target instanceof Element && (!target.isConnected || target.getClientRects().length === 0)) {
    return null;
  }

  const { top, left, width, height } = target.getBoundingClientRect();

  return { top, left, width, height };
}

/**
 * Places the popup against the box and says where it landed. Measures the popup after writing
 * the room it has, so a popup whose CSS caps it by `--available-height` is measured capped.
 */
export function place(popup: HTMLElement, box: Box, options: PlaceOptions) {
  const { sideOffset: gap, collisionPadding: pad } = options;
  const rtl = getComputedStyle(popup).direction === 'rtl';
  const { clientWidth: width, clientHeight: height } = popup.ownerDocument.documentElement;
  const right = box.left + box.width;
  const bottom = box.top + box.height;

  let side: Physical =
    options.side === 'inline-start'
      ? rtl
        ? 'right'
        : 'left'
      : options.side === 'inline-end'
        ? rtl
          ? 'left'
          : 'right'
        : options.side;

  const room = (at: Physical) =>
    ({
      top: box.top - gap - pad,
      bottom: height - bottom - gap - pad,
      left: box.left - gap - pad,
      right: width - right - gap - pad,
    })[at];

  const vertical = (at: Physical) => at === 'top' || at === 'bottom';

  const measure = (availableWidth: number, availableHeight: number) => {
    popup.style.setProperty('--available-width', `${availableWidth}px`);
    popup.style.setProperty('--available-height', `${availableHeight}px`);

    return { w: popup.offsetWidth, h: popup.offsetHeight };
  };

  // Its own size first, with the whole window to it: capped by the room beside the anchor (its CSS
  // does that by `--available-*`), it would always seem to fit.
  const whole = measure(width - pad * 2, height - pad * 2);

  // Flipped when it doesn't fit and the other side has more room.
  if ((vertical(side) ? whole.h : whole.w) > room(side) && room(opposite[side]) > room(side)) {
    side = opposite[side];
  }

  const { w, h } = vertical(side)
    ? measure(width - pad * 2, room(side))
    : measure(room(side), height - pad * 2);

  const shift = rtl && vertical(side) ? -options.alignOffset : options.alignOffset;
  let x: number;
  let y: number;

  if (vertical(side)) {
    y = side === 'top' ? box.top - gap - h : bottom + gap;

    const start = rtl ? right - w : box.left;
    const end = rtl ? box.left : right - w;
    const along = { start, center: box.left + box.width / 2 - w / 2, end }[options.align];

    x = clamp(along + shift, pad, width - pad - w);
  } else {
    x = side === 'left' ? box.left - gap - w : right + gap;

    const along = { start: box.top, center: box.top + box.height / 2 - h / 2, end: bottom - h }[
      options.align
    ];

    y = clamp(along + shift, pad, height - pad - h);
  }

  // Where the anchor's middle falls along the popup's edge: the arrow's place and the motion's origin.
  const middle = vertical(side) ? box.left + box.width / 2 - x : box.top + box.height / 2 - y;
  const length = vertical(side) ? w : h;
  const arrow = clamp(middle, options.arrowPadding, length - options.arrowPadding);
  const away = { top: h + gap, bottom: -gap, left: w + gap, right: -gap }[side];

  popup.style.position = 'fixed';
  popup.style.inset = `${y}px auto auto ${x}px`;
  popup.style.margin = '0';
  popup.style.setProperty('--anchor-width', `${box.width}px`);
  popup.style.setProperty('--anchor-height', `${box.height}px`);
  popup.style.setProperty('--arrow-offset', `${arrow}px`);
  popup.style.setProperty(
    '--transform-origin',
    vertical(side) ? `${arrow}px ${away}px` : `${away}px ${arrow}px`,
  );
  popup.dataset['side'] = side;
  popup.dataset['align'] = options.align;

  // The arrow is a child of the popup's own: along the edge that faces the anchor.
  for (const child of popup.querySelectorAll<HTMLElement>(':scope > [data-slot$="-arrow"]')) {
    child.dataset['side'] = side;
    child.dataset['align'] = options.align;
    child.toggleAttribute('data-arrow-clamped', arrow !== middle);
    child.style.left = vertical(side) ? 'var(--arrow-offset)' : '';
    child.style.top = vertical(side) ? '' : 'var(--arrow-offset)';
    child.style.translate = vertical(side) ? '-50% 0' : '0 -50%';
  }
}

/**
 * Keeps the popup against its anchor while it is open: placed now, then again on a frame after
 * the page scrolls (any scroller), the window resizes, or the popup or the anchor changes size. An
 * anchor that is only a box says nothing when it moves, so it is read on every frame.
 * `lost` runs once the anchor no longer renders; with no anchor yet (`null`: its trigger isn't on
 * the page so far) it waits. Returns what stops it.
 */
export function follow(
  popup: HTMLElement,
  anchor: () => PopupAnchor | null,
  options: PlaceOptions,
  lost: () => void,
): () => void {
  const view = popup.ownerDocument.defaultView;
  let frame = 0;

  let watching = 0;
  let last: Box | null = null;

  const run = () => {
    frame = 0;

    const target = anchor();

    if (target === null) {
      return;
    }

    const box = boxOf(target, popup.ownerDocument);

    if (box === null) {
      lost();

      return;
    }

    last = box;
    place(popup, box, options);
  };

  const later = () => {
    if (frame === 0) {
      frame = requestAnimationFrame(run);
    }
  };

  run();

  const sizes = new ResizeObserver(later);
  const target = anchor();

  sizes.observe(popup);

  if (target instanceof Element) {
    sizes.observe(target);
  }

  if (target !== null && isBox(target)) {
    const watch = () => {
      const box = boxOf(target, popup.ownerDocument);

      if (
        box &&
        last &&
        (box.top !== last.top ||
          box.left !== last.left ||
          box.width !== last.width ||
          box.height !== last.height)
      ) {
        run();
      }

      watching = requestAnimationFrame(watch);
    };

    watching = requestAnimationFrame(watch);
  }

  view?.addEventListener('scroll', later, { capture: true, passive: true });
  view?.addEventListener('resize', later, { passive: true });

  return () => {
    cancelAnimationFrame(frame);
    cancelAnimationFrame(watching);
    sizes.disconnect();
    view?.removeEventListener('scroll', later, { capture: true });
    view?.removeEventListener('resize', later);
  };
}

/** Whether the anchor is a box of the app's own, neither an element nor a point that stays. */
function isBox(anchor: PopupAnchor) {
  return (
    typeof anchor === 'object' && !(anchor instanceof Element) && 'getBoundingClientRect' in anchor
  );
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(value, Math.max(min, max)));
}
