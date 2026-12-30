/*
 * What the tour's parts share to move between steps: the element's box, followed even when
 * it goes (the page navigated, a block re-rendered), and the app's slow duration and
 * ease-out, which the highlight follows frame by frame.
 */

export interface SpotRect {
  x: number;
  y: number;
  width: number;
  height: number;
  radius: number;
}

/** A virtual anchor, as ui-sdk's popover takes one: it reads the box on every frame. */
export interface TrackedAnchor {
  getBoundingClientRect: () => DOMRect;
}

const tracked = new WeakMap<Element, TrackedAnchor>();

/**
 * The element's box, or its last box once it has none (detached, or hidden under
 * <Activity> while the next step's page opens): the step stays where it was instead of
 * jumping to the corner of the screen.
 */
export function trackedAnchor(element: Element): TrackedAnchor {
  const known = tracked.get(element);

  if (known) {
    return known;
  }

  let last = element.getBoundingClientRect();

  const anchor: TrackedAnchor = {
    getBoundingClientRect: () => {
      if (element.isConnected && element.getClientRects().length > 0) {
        last = element.getBoundingClientRect();
      }

      return last;
    },
  };

  tracked.set(element, anchor);

  return anchor;
}

/** The element's corner radius as CSS gives it (`9999px`, `50%`), for a box of this size. */
export function resolveRadius(radius: string, width: number, height: number): number {
  const value = Number.parseFloat(radius) || 0;
  const px = radius.trim().endsWith('%') ? (value / 100) * Math.min(width, height) : value;

  return Math.min(px, Math.min(width, height) / 2);
}

/** The same box shrunk to nothing at its centre: where a hole opens from and closes to. */
export function collapse(rect: SpotRect): SpotRect {
  return {
    x: rect.x + rect.width / 2,
    y: rect.y + rect.height / 2,
    width: 0,
    height: 0,
    radius: 0,
  };
}

export function lerpRect(from: SpotRect, to: SpotRect, t: number): SpotRect {
  const mix = (a: number, b: number) => a + (b - a) * t;

  return {
    x: mix(from.x, to.x),
    y: mix(from.y, to.y),
    width: mix(from.width, to.width),
    height: mix(from.height, to.height),
    radius: mix(from.radius, to.radius),
  };
}

/** A rounded rectangle cut out of the whole screen, for `clip-path`. */
export function holePath({ x, y, width, height, radius }: SpotRect): string {
  const r = Math.min(radius, width / 2, height / 2);
  const right = x + width;
  const bottom = y + height;

  // The screen, larger than any viewport, then the hole; even-odd leaves the hole out.
  const screen = 'M-1 -1H100000V100000H-1Z';
  const hole =
    `M${x + r} ${y}H${right - r}A${r} ${r} 0 0 1 ${right} ${y + r}` +
    `V${bottom - r}A${r} ${r} 0 0 1 ${right - r} ${bottom}` +
    `H${x + r}A${r} ${r} 0 0 1 ${x} ${bottom - r}` +
    `V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;

  return `path(evenodd, "${screen}${hole}")`;
}

/** One coordinate of a bezier from 0 to 1 through control points `a` and `b`, at `u`. */
function bezierAt(u: number, a: number, b: number): number {
  return 3 * a * u * (1 - u) ** 2 + 3 * b * u ** 2 * (1 - u) + u ** 3;
}

/** Its derivative in `u`. */
function bezierSlope(u: number, a: number, b: number): number {
  return 3 * a * (1 - u) ** 2 + 6 * (b - a) * u * (1 - u) + 3 * (1 - b) * u ** 2;
}

/** `cubic-bezier(x1, y1, x2, y2)` as a function of time from 0 to 1. */
function cubicBezier(x1: number, y1: number, x2: number, y2: number): (t: number) => number {
  return (t) => {
    let u = t;

    // Newton's method on x(u) = t; an app's curves converge in a few steps.
    for (let i = 0; i < 8; i++) {
      const error = bezierAt(u, x1, x2) - t;
      const d = bezierSlope(u, x1, x2);

      if (Math.abs(error) < 1e-5 || Math.abs(d) < 1e-6) {
        break;
      }

      u = Math.min(1, Math.max(0, u - error / d));
    }

    return bezierAt(u, y1, y2);
  };
}

export interface TourMotion {
  /** The app's slow duration in ms; 0 when it sets none, or with reduced motion. */
  duration: number;
  ease: (t: number) => number;
}

/** A CSS time in ms: `260ms`, or `.26s` as the minified stylesheet has it. */
function toMs(time: string): number {
  const value = Number.parseFloat(time) || 0;

  return time.trim().endsWith('ms') ? value : value * 1000;
}

/** The app's `--transition-duration-slow` and `--ease-out`, read from the page. */
export function readMotion(): TourMotion {
  const style = getComputedStyle(document.documentElement);
  const duration = toMs(style.getPropertyValue('--transition-duration-slow'));
  const curve = /cubic-bezier\(([^)]+)\)/.exec(style.getPropertyValue('--ease-out'));
  const points = curve?.[1]?.split(',').map(Number);

  const ease =
    points?.length === 4 && points.every(Number.isFinite)
      ? cubicBezier(points[0]!, points[1]!, points[2]!, points[3]!)
      : (t: number) => 1 - (1 - t) ** 3;

  return { duration, ease };
}
