'use client';

import { useState } from 'react';

import type { TourProps } from './tour.js';
import type { TourOptions, TourOutcome } from './tour.primitive.js';
import { useTourAnchor } from './use-tour-anchor.js';
import type { UseTourAnchorOptions } from './use-tour-anchor.js';

/** A step of a tour, as data: what it is, and where its element is. */
export interface TourStep {
  /** Its key, unique in the tour. */
  id: string;
  /**
   * The step's element, by a CSS selector (`[data-tour="nav-tests"]`); `null` for a centred
   * step that points at nothing (a welcome).
   */
  target: string | null;
  /** It blocks the page: all of it dimmed, no clicks on it. A centred step is, by default. */
  modal?: boolean | undefined;
}

export interface UseTourOptions extends UseTourAnchorOptions {
  /** When it ends, with how: `completed` (the last Next) or `dismissed` (Skip, Esc). */
  onClose?: ((outcome: TourOutcome) => void) | undefined;
}

export interface UseTourResult<Step extends TourStep> {
  open: boolean;
  /** Opens it on its first step. */
  start: () => void;
  /** The step on screen, of the steps shown (a step whose element never came is skipped). */
  step: Step | undefined;
  /** Its place among the steps shown, from 0, and how many they are: for "2 / 4". */
  index: number;
  count: number;
  /** It is the last step: its Next ends the tour ("Done"). */
  last: boolean;
  /** For `<Tour {...tour.props}>`: open, the step, the count, its element, pending, modal. */
  props: Pick<TourProps, 'open' | 'step' | 'count' | 'onStepChange' | 'onClose'> &
    Pick<TourOptions, 'anchor' | 'pending' | 'modal'>;
}

/**
 * A tour from its steps as data, for the Tour's props: which step, whether it is open, and each
 * step's element found by its selector (`useTourAnchor`), waited for while it streams in and
 * skipped when it never comes.
 *
 * ```tsx
 * const tour = useTour(steps, { onClose: (outcome) => save(outcome) });
 *
 * <Button onClick={tour.start}>Show me round</Button>
 * <Tour {...tour.props}>
 *   <TourSpotlight />
 *   <TourContent aria-label="Product tour">
 *     <TourHeader>
 *       <TourProgress>{tour.index + 1} / {tour.count}</TourProgress>
 *       <TourTitle>{titles[tour.step?.id]}</TourTitle>
 *     </TourHeader>
 *     <TourFooter>…<TourNext>{tour.last ? 'Done' : 'Next'}</TourNext></TourFooter>
 *   </TourContent>
 * </Tour>
 * ```
 */
export function useTour<Step extends TourStep>(
  steps: readonly Step[],
  { onClose, ...anchorOptions }: UseTourOptions = {},
): UseTourResult<Step> {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  // The steps whose element never came, by id: skipped for the rest of this run.
  const [skipped, setSkipped] = useState<readonly string[]>([]);

  const shown = steps.filter((candidate) => !skipped.includes(candidate.id));
  const at = Math.min(index, Math.max(shown.length - 1, 0));
  const step = shown[at];
  const anchor = useTourAnchor(open && step?.target ? step.target : null, anchorOptions);

  // A step whose element never came is left out, and the one after it takes its place: set
  // while rendering, as React allows for a state that follows another one.
  if (open && step && anchor.status === 'missing' && !skipped.includes(step.id)) {
    setSkipped([...skipped, step.id]);
  }

  const close = (outcome: TourOutcome) => {
    setOpen(false);
    onClose?.(outcome);
  };

  return {
    // Every step skipped: nothing left to show.
    open: open && shown.length > 0,
    start: () => {
      setSkipped([]);
      setIndex(0);
      setOpen(true);
    },
    step,
    index: at,
    count: shown.length,
    last: at + 1 >= shown.length,
    props: {
      open: open && shown.length > 0,
      step: at,
      count: shown.length,
      anchor: anchor.element,
      pending: anchor.status === 'waiting',
      modal: step?.modal ?? step?.target === null,
      onStepChange: setIndex,
      onClose: close,
    },
  };
}
