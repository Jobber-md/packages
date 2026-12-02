'use client';

import * as Sdk from '@ui-sdk/react/popover';
import {
  createContext,
  use,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { ComponentProps, KeyboardEvent, ReactNode, RefObject } from 'react';
import { createPortal } from 'react-dom';

import { Button } from '#/components/button/index.js';
import type { ButtonProps } from '#/components/button/index.js';
import { cn, mergeClass } from '#/utils/cn.js';

import {
  collapse,
  holePath,
  lerpRect,
  readMotion,
  resolveRadius,
  trackedAnchor,
} from './tour-motion.js';
import type { SpotRect } from './tour-motion.js';
import { tourStyles } from './tour.styles.js';

/** A tour's button: its look is the part's own; its children plain, as TourSkip's are Close's. */
export type TourButtonProps = Omit<ButtonProps, 'variant' | 'tone' | 'children'> & {
  children?: ReactNode;
};

/*
 * A product tour, step by step, composed from parts like the rest of the kit. Controlled:
 * the app keeps which tour and which step (and where to store that it was seen), the kit
 * shows one step beside its element. `useTourAnchor` finds the element.
 *
 *   <Tour open step={1} count={4} anchor={element} pending={!found} onStepChange={…} onClose={…}>
 *     <TourSpotlight />
 *     <TourContent side="right" aria-label="Product tour">
 *       <TourHeader>
 *         <TourProgress>2 / 4</TourProgress>
 *         <TourTitle>My tests</TourTitle>
 *         <TourDescription>…</TourDescription>
 *       </TourHeader>
 *       <TourFooter>
 *         <TourSkip>Skip</TourSkip>
 *         <TourActions>
 *           <TourBack>Back</TourBack>
 *           <TourNext>Next</TourNext>
 *         </TourActions>
 *       </TourFooter>
 *     </TourContent>
 *   </Tour>
 *
 * On ui-sdk's Popover, without a trigger: the step is its content, in the browser's top
 * layer (above the spotlight and the page), placed against a virtual anchor the tour moves
 * from step to step.
 *
 * Three layouts: `anchored` beside its element, `center` when the step points at nothing
 * (a welcome), `card` along the bottom of a phone, where an anchored popover would cover
 * what it points at. Esc closes the tour (dismissed), the arrows move between steps, focus
 * stays in the step and goes back where it was when the tour ends. A `modal` step (the
 * welcome) dims the whole page and takes no clicks on it; the others let the page be used.
 *
 * Between steps nothing jumps: while the next step's element is `pending` the last step
 * stays, then the highlight moves and resizes onto the new element, the popover glides to
 * its place and height and the text fades in. Motion follows the theme's durations, which
 * are 0 with reduced motion: the step changes at once and scrolling to the element is instant.
 */

export type TourLayout = 'anchored' | 'center' | 'card';

/** How a tour ended: through its last step, or closed before (Skip, Esc). */
export type TourOutcome = 'completed' | 'dismissed';

interface TourContextValue {
  open: boolean;
  step: number;
  count: number;
  layout: TourLayout;
  anchor: Element | null;
  modal: boolean;
  pending: boolean;
  /** The step has just changed: the popover glides to its new place. */
  moving: boolean;
  next: () => void;
  back: () => void;
  nextRef: RefObject<HTMLButtonElement | null>;
  returnFocusRef: RefObject<HTMLElement | null>;
}

const TourContext = createContext<TourContextValue | null>(null);

function useTour(): TourContextValue {
  const context = use(TourContext);

  if (!context) {
    throw new Error('Tour parts must be inside <Tour>.');
  }

  return context;
}

export interface TourProps {
  open: boolean;
  /** The current step, from 0. */
  step: number;
  /** How many steps the tour shows (skipped ones not counted). */
  count: number;
  /** The element the step points at; none: a centred step. */
  anchor?: Element | null;
  /**
   * The step's element isn't there yet (its block streams in, its page opens): the last
   * step stays on screen until it comes. At the start, nothing shows until then.
   */
  pending?: boolean;
  /**
   * The step blocks the page: all of it dimmed by `TourSpotlight`, no clicks on it. The
   * welcome is one. Focus stays in every step.
   */
  modal?: boolean;
  /** `card` on a phone; otherwise anchored when there is an anchor, centred when not. */
  layout?: 'auto' | 'card';
  onStepChange: (step: number) => void;
  onClose: (outcome: TourOutcome) => void;
  children: ReactNode;
}

/** One step as it is on screen. */
interface TourView {
  step: number;
  layout: TourLayout;
  anchor: Element | null;
  modal: boolean;
  children: ReactNode;
}

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function Tour({
  open,
  step,
  count,
  anchor = null,
  pending = false,
  modal = false,
  layout = 'auto',
  onStepChange,
  onClose,
  children,
}: TourProps) {
  const nextRef = useRef<HTMLButtonElement>(null);
  const returnFocusRef = useRef<HTMLElement>(null);
  const resolved: TourLayout = layout === 'card' ? 'card' : anchor ? 'anchored' : 'center';
  const current: TourView = { step, layout: resolved, anchor, modal, children };

  // The last step that was ready, kept on screen while the next one is pending.
  const [held, setHeld] = useState<TourView | null>(null);

  const stale =
    held?.step !== step ||
    held.anchor !== anchor ||
    held.layout !== resolved ||
    held.modal !== modal;

  if (open && !pending && stale) {
    setHeld(current);
  } else if (!open && held) {
    setHeld(null);
  }

  const view = pending ? held : current;
  const shown = open && view !== null;

  const {
    step: viewStep,
    layout: viewLayout,
    anchor: viewAnchor,
    modal: viewModal,
  } = view ?? current;

  // The step whose place the popover has reached; another one shown: it is on its way.
  const shownStep = shown ? viewStep : null;
  const [settled, setSettled] = useState(shownStep);

  if ((settled === null) !== (shownStep === null)) {
    setSettled(shownStep);
  }

  const moving = settled !== null && shownStep !== null && settled !== shownStep;

  useEffect(() => {
    if (!moving) {
      return;
    }

    const timer = setTimeout(() => setSettled(shownStep), readMotion().duration + 100);

    return () => clearTimeout(timer);
  }, [moving, shownStep]);

  // Where focus was before the tour, to go back there when it ends.
  useLayoutEffect(() => {
    if (shown && document.activeElement instanceof HTMLElement) {
      returnFocusRef.current = document.activeElement;
    }
  }, [shown]);

  // The element out of view (a long sidebar, a block below the fold): bring it in.
  useEffect(() => {
    if (!shown || !viewAnchor || viewLayout !== 'anchored') {
      return;
    }

    const box = viewAnchor.getBoundingClientRect();
    const inView = box.top >= 0 && box.bottom <= window.innerHeight;

    if (!inView) {
      viewAnchor.scrollIntoView({
        block: 'center',
        behavior: prefersReducedMotion() ? 'instant' : 'smooth',
      });
    }
  }, [shown, viewAnchor, viewLayout]);

  const value = useMemo<TourContextValue>(
    () => ({
      open: shown,
      step: viewStep,
      count,
      layout: viewLayout,
      anchor: viewAnchor,
      modal: viewModal,
      pending,
      moving,
      // While the next step is pending the buttons wait for it, not count past it.
      next: () => {
        if (pending) {
          return;
        }

        if (viewStep + 1 < count) {
          onStepChange(viewStep + 1);
        } else {
          onClose('completed');
        }
      },
      back: () => !pending && viewStep > 0 && onStepChange(viewStep - 1),
      nextRef,
      returnFocusRef,
    }),
    [
      shown,
      viewStep,
      count,
      viewLayout,
      viewAnchor,
      viewModal,
      pending,
      moving,
      onStepChange,
      onClose,
    ],
  );

  return (
    <TourContext value={value}>
      <Sdk.Popover
        open={shown}
        // Tab stays in the step; the page still scrolls and takes clicks, except on a modal
        // step, whose spotlight takes them.
        modal="trap-focus"
        // Nothing ends the tour on its own: a press on the page or focus leaving leave the
        // step where it is. Esc (Back on Android) and Skip end it.
        dismissible={false}
        onDismissAttempt={({ reason }) => {
          if (reason === 'escape-key' || reason === 'back') {
            onClose('dismissed');
          }
        }}
        onOpenChange={(next, details) => {
          if (!next && details.reason === 'close-press') {
            onClose('dismissed');
          }
        }}
      >
        {(view ?? current).children}
      </Sdk.Popover>
    </TourContext>
  );
}

/**
 * What the popup is placed against when the step has no element. A card: the middle of the
 * screen's bottom. A centred step: a point half the popup's height above the screen's
 * centre, which the popup hangs below, so its middle is on the screen's middle (ui-sdk's
 * `sideOffset` is a number, not a function of the popup's size). ui-sdk reads a virtual
 * anchor on every frame, so the point follows the popup's height as it changes.
 */
function viewportPoint(where: 'center' | 'bottom', popup: HTMLElement | null) {
  return {
    getBoundingClientRect: () => {
      const x = window.innerWidth / 2;
      const half = (popup?.offsetHeight ?? 0) / 2;
      const y = where === 'center' ? window.innerHeight / 2 - half : window.innerHeight;

      return new DOMRect(x, y, 0, 0);
    },
  };
}

export type TourContentProps = Omit<
  ComponentProps<typeof Sdk.PopoverContent>,
  'anchor' | 'initialFocus' | 'finalFocus' | 'keepMounted' | 'container' | 'ref'
>;

/**
 * One step's popup, placed by the tour's layout. `side`, `align` and `sideOffset` are for an
 * anchored step; a centred step and a card place themselves. The other props (`aria-label`,
 * `className`) go to the popup. On a new step the popup goes from its last height to the new
 * one and glides to its new place.
 */
export function TourContent({
  children,
  className,
  side = 'right',
  align = 'start',
  sideOffset = 12,
  collisionPadding = 16,
  onKeyDown,
  ...props
}: TourContentProps) {
  const { open, step, layout, anchor, pending, moving, next, back, nextRef, returnFocusRef } =
    useTour();
  const styles = tourStyles();
  const popupRef = useRef<HTMLDivElement | null>(null);
  // The same element, for the centred step's anchor, which reads its height.
  const [popup, setPopup] = useState<HTMLDivElement | null>(null);
  const lastHeight = useRef(0);
  const sizedStep = useRef(step);

  // The popup's height as it was drawn last, to grow or shrink from on the next step.
  const observePopup = useCallback((element: HTMLDivElement | null) => {
    popupRef.current = element;
    setPopup(element);

    if (!element) {
      return;
    }

    const observer = new ResizeObserver(([entry]) => {
      lastHeight.current = entry?.borderBoxSize[0]?.blockSize ?? element.offsetHeight;
    });

    observer.observe(element);

    // The app ends a tour by unmounting it, still open: ui-sdk returns focus then too, to
    // `finalFocus` (since 0.1.0-beta.6), as it does on a close.
    return () => {
      observer.disconnect();
      popupRef.current = null;
      setPopup(null);
      lastHeight.current = 0;
    };
  }, []);

  // Next takes the focus when the step hasn't got it, a frame after it opens or changes (when
  // ui-sdk moves it otherwise). A popover rendered open (a tour starts with its step on screen)
  // gets no initial focus from ui-sdk, and the step's own buttons come and go (Back on the
  // first step, Skip on the last): focus on one that went falls to the page.
  useEffect(() => {
    if (!open) {
      return;
    }

    const frame = requestAnimationFrame(() => {
      const element = popupRef.current;

      if (element && !element.contains(document.activeElement)) {
        nextRef.current?.focus();
      }
    });

    return () => cancelAnimationFrame(frame);
    // Keyed on `step` on purpose: the check is due on every new step, though it reads none.
    // oxlint-disable-next-line react/exhaustive-effect-dependencies
  }, [open, step, nextRef]);

  // From the last step's height to this one's (`data-moving` turns the transition on),
  // then back to its own height, so a text that rewraps later still fits.
  useLayoutEffect(() => {
    const element = popupRef.current;
    const from = lastHeight.current;

    if (sizedStep.current === step) {
      return;
    }

    sizedStep.current = step;

    if (!element || from === 0) {
      return;
    }

    element.style.height = '';

    const to = element.offsetHeight;

    if (Math.abs(to - from) < 1) {
      return;
    }

    element.style.height = `${from}px`;
    void element.offsetHeight;
    element.style.height = `${to}px`;

    const timer = setTimeout(() => {
      element.style.height = '';
    }, readMotion().duration + 50);

    return () => clearTimeout(timer);
  }, [step]);

  // A new anchor for every step: ui-sdk reads the anchor and the placement on every frame, so
  // the popup follows its element (the sidebar folding, the page scrolling) and, on a new
  // step, goes to the next one; `data-moving` makes that a glide.
  const placement = useMemo(
    () =>
      layout === 'anchored' && anchor
        ? { anchor: trackedAnchor(anchor), side, align, sideOffset }
        : layout === 'card'
          ? {
              anchor: viewportPoint('bottom', popup),
              side: 'top' as const,
              align: 'center' as const,
              sideOffset: 16,
            }
          : {
              anchor: viewportPoint('center', popup),
              side: 'bottom' as const,
              align: 'center' as const,
              sideOffset: 0,
            },
    [layout, anchor, popup, side, align, sideOffset],
  );

  const onStepKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);

    if (event.defaultPrevented) {
      return;
    }

    if (event.key === 'ArrowRight') {
      event.preventDefault();
      next();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      back();
    }
  };

  return (
    <Sdk.PopoverContent
      ref={observePopup}
      data-layout={layout}
      data-moving={moving || undefined}
      aria-busy={pending || undefined}
      initialFocus={() => nextRef.current}
      finalFocus={() => returnFocusRef.current}
      collisionPadding={collisionPadding}
      onKeyDown={onStepKeyDown}
      className={mergeClass(styles.popup(), className)}
      {...props}
      {...placement}
    >
      {children}
    </Sdk.PopoverContent>
  );
}

/** Where the hole is going: the element's box and the radius it is drawn with. */
interface SpotTarget {
  element: Element;
  radius: string;
}

interface SpotState {
  /** The hole as last drawn; null: no hole. */
  drawn: SpotRect | null;
  /** The hole when the target last changed, to move from. */
  from: SpotRect | null;
  start: number;
  target: SpotTarget | null;
}

/**
 * The whole page dimmed, square to the screen's edges, with a hole over the step's element
 * and the focus colour round it; the hole is as round as the element (an avatar: a circle).
 * It follows the element as it moves (the sidebar folding, the page scrolling) and, on a new
 * step, moves and resizes onto the next one. A modal step dims all of the page and blocks it;
 * a centred or card step that isn't modal leaves the page undimmed.
 *
 * In `<body>`, not in the top layer: the step, in the top layer, is above it without a
 * z-index, and so is a menu or a tooltip the page opens on a step that lets it be used. Two
 * elements shown into the top layer one by one stack in the order they were last shown, and
 * a second run of an effect (Strict Mode) would put the dimming over the step; as a layer of
 * ui-sdk's (`bindLayer`) it would also take the step's Esc and outside presses.
 */
export function TourSpotlight({ className, onMouseDown, ...props }: ComponentProps<'div'>) {
  const { open, layout, anchor, modal } = useTour();
  const backdropRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLSpanElement>(null);
  const state = useRef<SpotState>({ drawn: null, from: null, start: 0, target: null });
  const styles = tourStyles();
  const target = layout === 'anchored' ? anchor : null;
  const dimmed = modal || target !== null;

  useLayoutEffect(() => {
    const backdrop = backdropRef.current;
    const ring = ringRef.current;
    const spot = state.current;

    if (!open || !backdrop || !ring) {
      spot.drawn = null;

      return;
    }

    const { duration, ease } = readMotion();

    // The least a hole is rounded: the ring's own `rounded-lg`.
    const least = Number.parseFloat(getComputedStyle(ring).borderTopLeftRadius) || 0;

    spot.from = spot.drawn;
    spot.start = performance.now();
    spot.target = target
      ? { element: target, radius: getComputedStyle(target).borderTopLeftRadius }
      : null;

    let frame = 0;
    let lastPath = '';

    // Every frame while shown: the element may move with a transition nobody announces.
    const draw = (now: number) => {
      const t = duration > 0 ? Math.min(1, (now - spot.start) / duration) : 1;
      const goal = spot.target ? boxOf(spot.target, least) : null;
      // No hole yet: it opens from the element's centre; none wanted: it closes to its own.
      const from = spot.from ?? (goal ? collapse(goal) : null);
      const to = goal ?? (from ? collapse(from) : null);
      const rect = from && to ? lerpRect(from, to, ease(t)) : null;

      spot.drawn = goal || t < 1 ? rect : null;

      const path = spot.drawn ? holePath(spot.drawn) : 'none';

      if (path !== lastPath) {
        lastPath = path;
        backdrop.style.clipPath = path;

        if (spot.drawn) {
          const { x, y, width, height, radius } = spot.drawn;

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

    draw(spot.start);

    return () => cancelAnimationFrame(frame);
  }, [open, target]);

  if (!open) {
    return null;
  }

  return createPortal(
    <div
      ref={backdropRef}
      aria-hidden
      data-slot="tour-spotlight"
      data-hidden={!dimmed || undefined}
      data-modal={modal || undefined}
      className={cn(styles.spotlight(), className)}
      onMouseDown={(event) => {
        onMouseDown?.(event);

        // A press on a modal step's page leaves the focus in the step.
        if (modal) {
          event.preventDefault();
        }
      }}
      {...props}
    >
      <span ref={ringRef} className={styles.ring()} />
    </div>,
    document.body,
  );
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

export function TourHeader({ className, children, ...props }: ComponentProps<'div'>) {
  const { step } = useTour();
  const styles = tourStyles();

  return (
    <div
      data-slot="tour-header"
      // A new step is read out as it comes: the focus stays on Next.
      aria-live="polite"
      className={cn(styles.header(), className)}
      {...props}
    >
      {/* New for every step, so the step's text fades in. */}
      <div key={step} className={styles.text()}>
        {children}
      </div>
    </div>
  );
}

/** "2 / 5": where in the tour the step is; the text is the app's. */
export function TourProgress({ className, ...props }: ComponentProps<'p'>) {
  return (
    <p data-slot="tour-progress" className={cn(tourStyles().progress(), className)} {...props} />
  );
}

/** Names the step, an `h2`. */
export function TourTitle({ className, ...props }: ComponentProps<typeof Sdk.PopoverTitle>) {
  return <Sdk.PopoverTitle className={mergeClass(tourStyles().title(), className)} {...props} />;
}

/** Describes the step, a `p`. */
export function TourDescription({
  className,
  ...props
}: ComponentProps<typeof Sdk.PopoverDescription>) {
  return (
    <Sdk.PopoverDescription
      className={mergeClass(tourStyles().description(), className)}
      {...props}
    />
  );
}

export function TourFooter({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div data-slot="tour-footer" className={cn(tourStyles().footer(), className)} {...props} />
  );
}

/** Back and Next, at the end of the footer. */
export function TourActions({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div data-slot="tour-actions" className={cn(tourStyles().actions(), className)} {...props} />
  );
}

/**
 * Closes the tour before its end: it counts as dismissed. Also Esc. It is the popover's
 * Close, which a focus trap needs so that a touch screen reader can leave the step.
 */
export function TourSkip({ children, ...props }: TourButtonProps) {
  return (
    <Sdk.PopoverClose render={<Button variant="ghost" tone="neutral" size="sm" {...props} />}>
      {children}
    </Sdk.PopoverClose>
  );
}

/** The step before; not on the first one. Also ←. */
export function TourBack({ onClick, ...props }: TourButtonProps) {
  const { step, back } = useTour();

  if (step === 0) {
    return null;
  }

  return (
    <Button
      variant="outline"
      tone="neutral"
      size="sm"
      onClick={(event, details) => {
        onClick?.(event, details);
        back();
      }}
      {...props}
    />
  );
}

/** The next step; on the last one it ends the tour as completed. Also →. Takes the focus. */
export function TourNext({ onClick, ...props }: TourButtonProps) {
  const { next, nextRef } = useTour();

  return (
    <Button
      ref={nextRef}
      size="sm"
      onClick={(event, details) => {
        onClick?.(event, details);
        next();
      }}
      {...props}
    />
  );
}

/** Whether the step is the tour's last: the app labels Next as "Done" there. */
export function useTourStep(): { step: number; count: number; last: boolean } {
  const { step, count } = useTour();

  return { step, count, last: step + 1 >= count };
}
