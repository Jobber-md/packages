'use client';

import { useEffect, useState } from 'react';

export type TourAnchorStatus = 'idle' | 'waiting' | 'found' | 'missing';

export interface TourAnchor {
  /** `idle`: no selector; `waiting`: not on the page yet; `missing`: never came. */
  status: TourAnchorStatus;
  element: Element | null;
}

export interface UseTourAnchorOptions {
  /** How long to wait for the element before giving up on it, in ms. */
  timeout?: number;
  /** False: don't look (a phone shows the step as a card without its element). */
  enabled?: boolean;
}

/**
 * Skeletons stand in for blocks still streaming: a step never points at one, and an
 * element that is in the layout but has no box (hidden, a closed drawer) doesn't count.
 */
function findVisible(selector: string): Element | null {
  for (const element of document.querySelectorAll(selector)) {
    const placeholder = element.closest('[data-slot="skeleton"], [aria-busy="true"], [hidden]');

    if (!placeholder && element.getClientRects().length > 0) {
      return element;
    }
  }

  return null;
}

/**
 * The element a tour's step points at, by a CSS selector (`[data-tour="nav-tests"]`). It
 * waits for the element to appear (blocks come in under <Suspense>), follows it when the
 * page re-renders it, and says `missing` after `timeout`, so the tour can skip the step.
 */
export function useTourAnchor(
  selector: string | null,
  { timeout = 4000, enabled = true }: UseTourAnchorOptions = {},
): TourAnchor {
  const key = enabled ? selector : null;
  const [found, setFound] = useState<{ key: string; anchor: TourAnchor } | null>(null);

  useEffect(() => {
    if (!key) {
      return;
    }

    // Undefined until the first look, so that one always reports, even "not yet".
    let current: Element | null | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const wait = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        setFound({ key, anchor: { status: 'missing', element: null } });
      }, timeout);
    };

    const check = () => {
      const element = findVisible(key);

      if (element === current) {
        return;
      }

      current = element;

      if (element) {
        clearTimeout(timer);
        setFound({ key, anchor: { status: 'found', element } });
      } else {
        // It went (the page re-rendered): wait for it again.
        setFound({ key, anchor: { status: 'waiting', element: null } });
        wait();
      }
    };

    const observer = new MutationObserver(check);

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-tour', 'hidden', 'aria-busy', 'data-slot'],
    });
    wait();
    const frame = requestAnimationFrame(check);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, [key, timeout]);

  if (!key) {
    return { status: 'idle', element: null };
  }

  return found?.key === key ? found.anchor : { status: 'waiting', element: null };
}
