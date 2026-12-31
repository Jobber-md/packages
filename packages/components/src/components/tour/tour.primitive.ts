import { bindLayer, definePrimitive } from '@ui-sdk/core';

import {
  collapse,
  holePath,
  lerpRect,
  readMotion,
  resolveRadius,
  trackedAnchor,
} from './tour-motion.js';
import type { SpotRect } from './tour-motion.js';

export type TourLayout = 'anchored' | 'center' | 'card';

/** How a tour ended: through its last step, or closed before (Skip, Esc). */
export type TourOutcome = 'completed' | 'dismissed';

export interface TourOptions {
  open?: boolean | undefined;
  /** The current step, from 0. */
  step?: number | undefined;
  /** How many steps the tour shows (skipped ones not counted). */
  count?: number | undefined;
  /** The element the step points at; none: a centred step. */
  anchor?: Element | null | undefined;
  /**
   * The step's element isn't there yet (its block streams in, its page opens): the last
   * step stays on screen until it comes. At the start, nothing shows until then.
   */
  pending?: boolean | undefined;
  /**
   * The step blocks the page: all of it dimmed by the spotlight, no clicks on it. The
   * welcome is one. Focus stays in every step.
   */
  modal?: boolean | undefined;
  /** `card` on a phone; otherwise anchored when there is an anchor, centred when not. */
  layout?: 'auto' | 'card' | undefined;
  onStepChange?: ((step: number) => void) | undefined;
  onClose?: ((outcome: TourOutcome) => void) | undefined;
}

/** One step as it is on screen. */
interface TourView {
  step: number;
  layout: TourLayout;
  anchor: Element | null;
  modal: boolean;
}

interface TourState {
  /** The step on screen: the current one, or the last one while the next is pending. */
  view: TourView | null;
  count: number;
  pending: boolean;
  /** The step whose place the popup has reached; another one on screen: it is on its way. */
  settled: number | null;
}

/** What the popup is placed against, which the tour moves from step to step. */
export interface TourAnchor {
  getBoundingClientRect: () => DOMRect;
}

/** What a tour's content renders with: its layout, and what its popover stands against. */
export interface TourContentState {
  layout: TourLayout;
  moving: boolean;
  pending: boolean;
  anchor: TourAnchor;
}

function viewOf({
  step = 0,
  anchor = null,
  modal = false,
  layout = 'auto',
}: TourOptions): TourView {
  return {
    step,
    layout: layout === 'card' ? 'card' : anchor ? 'anchored' : 'center',
    anchor,
    modal,
  };
}

/** The step's view, from the options; while the next step is pending, nothing new. */
function viewFrom(options: TourOptions): Partial<TourState> {
  const base = { count: options.count ?? 0, pending: !!options.pending };

  if (!options.open) {
    return { ...base, view: null };
  }

  return options.pending ? base : { ...base, view: viewOf(options) };
}

function isMoving({ view, settled }: TourState) {
  return view !== null && settled !== null && settled !== view.step;
}

/** The element the spotlight's hole is over: the step's, when it is anchored. */
function targetOf({ view }: TourState) {
  return view?.layout === 'anchored' ? view.anchor : null;
}

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** The element out of view (a long sidebar, a block below the fold): bring it in. */
function bringIntoView(element: Element | null) {
  if (!element) {
    return;
  }

  const box = element.getBoundingClientRect();

  if (box.top < 0 || box.bottom > window.innerHeight) {
    element.scrollIntoView({
      block: 'center',
      behavior: prefersReducedMotion() ? 'instant' : 'smooth',
    });
  }
}

/** Where the hole is going: the element's box and the radius it is drawn with. */
interface SpotTarget {
  element: Element;
  radius: string;
}

/** The element's box in the viewport, rounded like the element and at least `least`. */
function boxOf({ element, radius }: SpotTarget, least: number): SpotRect {
  const box = trackedAnchor(element).getBoundingClientRect();
  const own = resolveRadius(radius, box.width, box.height);

  return {
    x: box.left,
    y: box.top,
    width: box.width,
    height: box.height,
    radius: Math.min(Math.max(own, least), Math.min(box.width, box.height) / 2),
  };
}

/**
 * A product tour without React, as @ui-sdk/core is to @ui-sdk/react: which step is on
 * screen, how it moves to the next, and the spotlight. tour.tsx renders it on the kit's
 * Popover, which places the step.
 *
 * Controlled: the app keeps which step and whether the tour is open; Next and Back ask it
 * through `onStepChange`, the last Next and a dismissal end it through `onClose`. While the
 * next step's element is `pending` the last step stays (`view`), then the spotlight's hole
 * moves and resizes onto the new element, the popup glides to its place and height
 * (`data-moving`) and Next takes the focus. Motion follows the app's slow duration, which
 * is 0 with reduced motion: the step changes at once.
 */
export const tour = definePrimitive({
  name: 'tour',
  options: {
    open: 'boolean',
    step: 'number',
    count: 'number',
    anchor: 'value',
    pending: 'boolean',
    modal: 'boolean',
    layout: 'string',
    onStepChange: 'callback',
    onClose: 'callback',
  },
  state: (options: TourOptions): TourState => {
    const view = viewFrom(options).view ?? null;

    return {
      view,
      count: options.count ?? 0,
      pending: !!options.pending,
      settled: view?.step ?? null,
    };
  },
  sync: viewFrom,
  api: (context) => {
    const { store } = context;
    let timer: ReturnType<typeof setTimeout> | undefined;

    // A new step on screen: the popup is on its way until that duration is over.
    store.subscribe(() => {
      const { view, settled } = store.get();
      const step = view?.step ?? null;

      if (step === null || settled === null) {
        clearTimeout(timer);

        if (settled !== step) {
          store.set({ settled: step });
        }

        return;
      }

      if (settled !== step) {
        clearTimeout(timer);
        timer = setTimeout(
          () => store.set({ settled: store.get().view?.step ?? null }),
          readMotion().duration + 100,
        );
      }
    });

    context.onDestroy(() => clearTimeout(timer));

    /*
     * A centred step hangs from a point half the popup's height above the screen's centre,
     * so its middle is on the screen's middle (`sideOffset` is a number, not a
     * function of the popup's size); a card from the middle of the screen's bottom. The
     * placement reads the anchor on every frame, so the popup follows its element (the sidebar
     * folding, the page scrolling) and, on a new step, goes to the next one.
     */
    const anchor: TourAnchor = {
      getBoundingClientRect: () => {
        const view = store.get().view;

        if (view?.layout === 'anchored' && view.anchor) {
          return trackedAnchor(view.anchor).getBoundingClientRect();
        }

        const x = window.innerWidth / 2;
        const half = (context.element('content')?.offsetHeight ?? 0) / 2;
        const y = view?.layout === 'card' ? window.innerHeight : window.innerHeight / 2 - half;

        return new DOMRect(x, y, 0, 0);
      },
    };

    return {
      anchor,
      /** The step's Next, which takes the focus. */
      nextElement: () => context.element('next'),
      /** The next step; on the last one the tour ends as completed. While pending, nothing. */
      next() {
        const { view, pending, count } = store.get();

        if (!view || pending) {
          return;
        }

        if (view.step + 1 < count) {
          context.options().onStepChange?.(view.step + 1);
        } else {
          context.options().onClose?.('completed');
        }
      },
      /** The step before; not on the first one. While pending, nothing. */
      back() {
        const { view, pending } = store.get();

        if (view && !pending && view.step > 0) {
          context.options().onStepChange?.(view.step - 1);
        }
      },
      /** Ends the tour before its end: Skip, Esc. */
      dismiss() {
        context.options().onClose?.('dismissed');
      },
    };
  },
  // An agent steps through it as a person does, or ends it; the app keeps the step.
  agent: { actions: ['next', 'back', 'dismiss'] },
  slots: (slot) => ({
    root: slot<object, { open: boolean }>({
      state: (state) => ({ open: state.view !== null }),
    }),
    content: slot<object, TourContentState>({
      state: (state, { api }) => ({
        layout: state.view?.layout ?? 'center',
        moving: isMoving(state),
        pending: state.pending,
        anchor: api.anchor,
      }),
      attrs: (state) => ({
        'data-layout': state.view?.layout,
        'data-moving': isMoving(state) ? '' : undefined,
        'aria-busy': state.pending ? 'true' : undefined,
      }),
      on: {
        keydown: (event, { api }) => {
          const { key } = event;

          if (key === 'ArrowRight') {
            event.preventDefault();
            api.next();
          } else if (key === 'ArrowLeft') {
            event.preventDefault();
            api.back();
          }
        },
      },
      bind: (el, part) => {
        const { store, api } = part;
        let height = 0;
        let step = store.get().view?.step;
        let anchor = targetOf(store.get());
        let frame = 0;
        let timer: ReturnType<typeof setTimeout> | undefined;

        // Next takes the focus when the step hasn't got it, a frame after it opens or
        // changes (the popover moves it as it opens): the step's own buttons come and go (Back
        // on the first step, Skip on the last), and focus on one that went falls to the page.
        const focusNext = () => {
          cancelAnimationFrame(frame);
          frame = requestAnimationFrame(() => {
            if (!el.contains(document.activeElement)) {
              api.nextElement()?.focus();
            }
          });
        };

        // The popup's height as it was drawn last, to grow or shrink from on the next step.
        const observer = new ResizeObserver(([entry]) => {
          height = entry?.borderBoxSize[0]?.blockSize ?? el.offsetHeight;
        });

        // From the last step's height to this one's (`data-moving` turns the transition on),
        // then back to its own height, so a text that rewraps later still fits.
        const resize = () => {
          const from = height;

          el.style.height = '';

          const to = el.offsetHeight;

          if (from === 0 || Math.abs(to - from) < 1) {
            return;
          }

          el.style.height = `${from}px`;
          // Reading the layout makes the browser take the start height before the end one.
          el.getBoundingClientRect();
          el.style.height = `${to}px`;

          clearTimeout(timer);
          timer = setTimeout(() => {
            el.style.height = '';
          }, readMotion().duration + 50);
        };

        const off = store.subscribe(() => {
          const view = store.get().view;
          const target = targetOf(store.get());

          if (target !== anchor) {
            anchor = target;
            bringIntoView(target);
          }

          if (view && view.step !== step) {
            step = view.step;
            resize();
            focusNext();
          }
        });

        // One of ui-sdk's layers, as its dialogs are: a press on the step isn't one outside a
        // dialog it stands over, and Esc goes to whichever of the two opened last. A press
        // outside leaves the step where it is.
        const offLayer = bindLayer(el, {
          onDismiss: (reason) => {
            if (reason === 'escape-key' && store.get().view !== null) {
              api.dismiss();
            }
          },
        });

        observer.observe(el);
        bringIntoView(anchor);
        focusNext();

        return () => {
          off();
          offLayer();
          observer.disconnect();
          cancelAnimationFrame(frame);
          clearTimeout(timer);
          el.style.height = '';
        };
      },
    }),
    /*
     * The whole page dimmed, with a hole over the step's element and the focus colour round
     * it (the spotlight's first child); the hole is as round as the element (an avatar: a
     * circle). A modal step dims all of the page and blocks it; a centred or card step that
     * isn't modal leaves the page undimmed.
     */
    spotlight: slot({
      present: (state) => state.view !== null,
      attrs: (state) => ({
        'aria-hidden': 'true',
        'data-hidden': state.view?.modal || targetOf(state) ? undefined : '',
        'data-modal': state.view?.modal ? '' : undefined,
      }),
      on: {
        // A press on a modal step's page leaves the focus in the step.
        mousedown: (event, { store }) => {
          if (store.get().view?.modal) {
            event.preventDefault();
          }
        },
      },
      bind: (el, { store }) => {
        const ring = el.firstElementChild instanceof HTMLElement ? el.firstElementChild : null;

        if (!ring) {
          return;
        }

        const { duration, ease } = readMotion();
        // The least a hole is rounded: the ring's own radius.
        const least = Number.parseFloat(getComputedStyle(ring).borderTopLeftRadius) || 0;

        let drawn: SpotRect | null = null;
        let from: SpotRect | null = null;
        let start = performance.now();
        let target: SpotTarget | null = null;
        let element: Element | null | undefined;
        let frame = 0;
        let lastPath = '';

        // A new element: the hole moves from where it is drawn now.
        const retarget = () => {
          const next = targetOf(store.get());

          if (next === element) {
            return;
          }

          element = next;
          from = drawn;
          start = performance.now();
          target = next
            ? { element: next, radius: getComputedStyle(next).borderTopLeftRadius }
            : null;
        };

        // Every frame while shown: the element may move with a transition nobody announces.
        const draw = (now: number) => {
          const t = duration > 0 ? Math.min(1, (now - start) / duration) : 1;
          const goal = target ? boxOf(target, least) : null;
          // No hole yet: it opens from the element's centre; none wanted: it closes to its own.
          const origin = from ?? (goal ? collapse(goal) : null);
          const end = goal ?? (origin ? collapse(origin) : null);
          const rect = origin && end ? lerpRect(origin, end, ease(t)) : null;

          drawn = goal || t < 1 ? rect : null;

          const path = drawn ? holePath(drawn) : 'none';

          if (path !== lastPath) {
            lastPath = path;
            el.style.clipPath = path;

            if (drawn) {
              const { x, y, width, height, radius } = drawn;

              ring.style.transform = `translate(${x}px, ${y}px)`;
              ring.style.width = `${width}px`;
              ring.style.height = `${height}px`;
              ring.style.borderRadius = `${radius}px`;
              // A hole closing to a point shows no ring round it.
              ring.style.opacity = `${Math.min(1, Math.min(width, height) / 12)}`;
            } else {
              ring.style.opacity = '0';
            }
          }

          frame = requestAnimationFrame(draw);
        };

        retarget();
        draw(start);

        const off = store.subscribe(retarget);

        return () => {
          off();
          cancelAnimationFrame(frame);
        };
      },
    }),
    header: slot<object, { step: number }>({
      state: (state) => ({ step: state.view?.step ?? 0 }),
      // A new step is read out as it comes: the focus stays on Next.
      attrs: () => ({ 'aria-live': 'polite' }),
    }),
    back: slot({
      present: (state) => (state.view?.step ?? 0) > 0,
      press: ({ api }) => api.back(),
    }),
    next: slot({
      press: ({ api }) => api.next(),
    }),
  }),
});
