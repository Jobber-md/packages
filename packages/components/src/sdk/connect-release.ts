/*
 * ui-sdk's `createConnect` ends a wire let go away from every port without a word: the draft
 * goes back to `null`, as on Escape, and only a made connection reaches `connect`
 * (0.1.0-beta.24, `@ui-sdk/core` foundation/canvas/connect). A flow editor asks what to put
 * where such a wire was let go, so this follows the press that drew it: once the pointer is up
 * and createConnect has had its turn, it tells a release from a connection and from Escape.
 * A `release` callback on createConnect, with the point, would let it go.
 */

/** Where a wire was let go, in client pixels. */
export interface ReleasePoint {
  clientX: number;
  clientY: number;
  event: PointerEvent;
}

/** How far the pointer must travel for a press on a port to count as a drawn wire, in pixels. */
const DRAWN = 4;

/**
 * Follows the press `down` that started a wire. `connected` says whether the wire was made;
 * `release` hears a wire let go elsewhere after the pointer travelled, never one put back
 * with Escape.
 */
export function watchConnectRelease(
  down: PointerEvent,
  connected: () => boolean,
  release: (point: ReleasePoint) => void,
): void {
  let canceled = false;

  const onKey = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      canceled = true;
    }
  };

  const stop = () => {
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', stop);
    window.removeEventListener('keydown', onKey, true);
  };

  const onUp = (event: PointerEvent) => {
    if (event.pointerId !== down.pointerId) {
      return;
    }

    stop();

    const travelled = Math.hypot(event.clientX - down.clientX, event.clientY - down.clientY);

    // createConnect makes the connection in its own handler of this release, which may run
    // after this one: the next task sees whether it did.
    setTimeout(() => {
      if (!canceled && !connected() && travelled >= DRAWN) {
        release({ clientX: event.clientX, clientY: event.clientY, event });
      }
    }, 0);
  };

  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', stop);
  window.addEventListener('keydown', onKey, true);
}
