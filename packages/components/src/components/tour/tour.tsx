'use client';

import {
  createParts,
  mergeProps,
  renderElement,
  usePart,
  usePrimitive,
} from '@ui-sdk/react/primitive';
import type { PartProps } from '@ui-sdk/react/primitive';
import { useEffect, useEffectEvent, useState, useSyncExternalStore } from 'react';
import type { ComponentProps, KeyboardEvent, ReactNode } from 'react';
import { createPortal } from 'react-dom';

import { ButtonPart } from '#/components/button/button-part.js';
import type { ButtonPartProps } from '#/components/button/button-part.js';
import { Popover, PopoverClose, PopoverPanel } from '#/components/popover/popover.js';
import type { PopoverContentProps } from '#/components/popover/popover.js';
import { withLook } from '#/sdk/look.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { trapTab } from '#/utils/trap-tab.js';
import type { Look } from '#/variants/variant-of.js';

import { tour } from './tour.primitive.js';
import type { TourContentState, TourOptions, TourOutcome } from './tour.primitive.js';

const parts = createParts(tour, {
  spotlight: 'div',
  header: 'div',
  back: 'button',
  next: 'button',
});

/**
 * A tour's button: what a Button does, its look the CSS's by its slot (`tour-skip`, `tour-back`,
 * `tour-next`); its children plain, as TourSkip's are Close's.
 */
export type TourButtonProps = Omit<ButtonPartProps, 'children'> & {
  children?: ReactNode;
};

export interface TourProps extends TourOptions {
  open: boolean;
  step: number;
  count: number;
  onStepChange: (step: number) => void;
  onClose: (outcome: TourOutcome) => void;
  children: ReactNode;
}

/**
 * A product tour, step by step, composed from parts like the rest of the kit. Controlled:
 * the app keeps which tour and which step (and where to store that it was seen), the kit
 * shows one step beside its element. `useTourAnchor` finds the element.
 *
 * ```tsx
 * <Tour open step={1} count={4} anchor={element} pending={!found} onStepChange={…} onClose={…}>
 *   <TourSpotlight />
 *   <TourContent side="right" aria-label="Product tour">
 *     <TourHeader>
 *       <TourProgress>2 / 4</TourProgress>
 *       <TourTitle>My tests</TourTitle>
 *       <TourDescription>…</TourDescription>
 *     </TourHeader>
 *     <TourFooter>
 *       <TourSkip>Skip</TourSkip>
 *       <TourActions>
 *         <TourBack>Back</TourBack>
 *         <TourNext>{last ? 'Done' : 'Next'}</TourNext>
 *       </TourActions>
 *     </TourFooter>
 *   </TourContent>
 * </Tour>
 * ```
 *
 * What it does is `tour` (tour.primitive.ts); the step is the kit's Popover without a trigger, in
 * the browser's top layer (above the spotlight and the page), placed against an anchor the
 * tour moves from step to step. The step's texts are the app's, from its own step and count:
 * while the next step is `pending` the tour keeps the children it was given for the last
 * one, so they stay together.
 *
 * Three layouts: `anchored` beside its element, `center` when the step points at nothing
 * (a welcome), `card` along the bottom of a phone, where an anchored popover would cover
 * what it points at. Esc closes the tour (dismissed), the arrows move between steps, focus
 * stays in the step and goes back where it was when the tour ends. A `modal` step (the
 * welcome) dims the whole page and takes no clicks on it; the others let the page be used.
 */
export function Tour({ children, ...options }: TourProps) {
  const handle = usePrimitive(tour, options);
  // The children of the last step that was ready, kept while the next one is pending.
  const [held, setHeld] = useState(children);

  if (!options.pending && held !== children) {
    setHeld(children);
  }

  return usePart(
    handle,
    'root',
    {},
    {
      render: (_props, { open }) => (
        <Popover
          open={open}
          // The app closes it. Nothing ends the tour on its own: a press on the page or focus
          // leaving leave the step where it is, Skip ends it (and Esc, which the step hears).
          onOpenChange={(_next, details) => {
            details.cancel();

            if (details.reason === 'close-press') {
              handle.api.dismiss();
            }
          }}
        >
          <BackEnds open={open} onBack={() => handle.api.dismiss()} />
          {options.pending ? held : children}
        </Popover>
      ),
    },
  );
}

/** What the browser gives of `CloseWatcher`, which TypeScript's DOM doesn't know yet. */
type BackWatcher = EventTarget & { destroy: () => void };

/**
 * Back on Android ends the tour instead of leaving the page, where the browser tells of it
 * (`CloseWatcher`). Esc comes to it too, but only a press nothing took, and the step takes it.
 */
function BackEnds({ open, onBack }: { open: boolean; onBack: () => void }) {
  const back = useEffectEvent(onBack);

  useEffect(() => {
    const Watcher = (window as { CloseWatcher?: new () => BackWatcher }).CloseWatcher;

    if (!open || !Watcher) {
      return undefined;
    }

    const watcher = new Watcher();

    watcher.addEventListener('close', () => back());

    return () => watcher.destroy();
  }, [open]);

  return null;
}

/** The popup's props: a div's, and where an anchored step stands beside its element. */
export type TourContentProps = Loose<PartProps<'div', TourContentState>> &
  // `data-layout` is where the step stands, which the tour writes.
  Omit<Look<'tour-content'>, 'layout'> &
  Pick<PopoverContentProps, 'side' | 'align' | 'sideOffset' | 'alignOffset' | 'collisionPadding'>;

/** Where a centred step and a card hang from their anchor; an anchored step takes its props. */
const placements = {
  card: { side: 'top', align: 'center', sideOffset: 16 },
  center: { side: 'bottom', align: 'center', sideOffset: 0 },
} as const;

/**
 * One step's popup, placed by the tour's layout. `side`, `align` and `sideOffset` are for an
 * anchored step; a centred step and a card place themselves. The other props (`aria-label`,
 * `className`) go to the popup. On a new step the popup goes from its last height to the new
 * one and glides to its new place; Next takes the focus.
 */
export function TourContent({
  side = 'right',
  align = 'start',
  sideOffset = 12,
  alignOffset,
  collisionPadding = 16,
  ...props
}: TourContentProps) {
  return usePart(
    tour,
    'content',
    {},
    {
      ...defined(withLook('tour-content', props)),
      render: (partProps, state) => (
        <PopoverPanel
          {...mergeProps(partProps, {
            // Tab stays in the step; the page still scrolls and takes clicks, except on a modal
            // step, whose spotlight takes them.
            onKeyDown: (event: KeyboardEvent<HTMLDivElement>) =>
              trapTab(event.nativeEvent, event.currentTarget),
          })}
          // A slot of its own, `tour-content`, so an app dresses it apart from its popovers.
          name="tour"
          dismissible={false}
          anchor={state.anchor}
          initialFocus="[data-slot='tour-next']"
          collisionPadding={collisionPadding}
          {...(state.layout === 'anchored'
            ? { side, align, sideOffset, alignOffset }
            : placements[state.layout])}
        />
      ),
    },
  );
}

const noSubscription = () => () => {};

/**
 * The whole page dimmed, square to the screen's edges, with a hole over the step's element
 * and the focus colour round it (tour.primitive.ts draws it).
 *
 * In `<body>`, not in the top layer: the step, in the top layer, is above it without a
 * z-index, and so is a menu or a tooltip the page opens on a step that lets it be used. Two
 * elements shown into the top layer one by one stack in the order they were last shown, and
 * a second run of an effect (Strict Mode) would put the dimming over the step. Not on the
 * server, which has no `<body>` to portal to.
 */
export function TourSpotlight(props: Loose<PartProps<'div'>>) {
  const inBrowser = useSyncExternalStore(
    noSubscription,
    () => true,
    () => false,
  );

  if (!inBrowser) {
    return null;
  }

  return createPortal(
    <parts.Spotlight {...defined(props)}>
      <span data-slot="tour-ring" />
    </parts.Spotlight>,
    document.body,
  );
}

/** The step's texts, read out as each step comes; they fade in. */
export function TourHeader({
  children,
  ...props
}: Loose<Omit<PartProps<'div'>, 'children'>> & { children?: ReactNode }) {
  return (
    <parts.Header {...defined(props)}>
      {/* New for every step, so the step's text fades in. */}
      {({ step }) => (
        <div key={step} data-slot="tour-text">
          {children}
        </div>
      )}
    </parts.Header>
  );
}

/** "2 / 5": where in the tour the step is; the text is the app's. */
export function TourProgress(props: ComponentProps<'p'>) {
  return <p data-slot="tour-progress" {...props} />;
}

/** Names the step, an `h2`. */
export function TourTitle({ render, ...props }: Loose<PartProps<'h2'>>) {
  return renderElement('h2', { 'data-slot': 'tour-title', ...props }, render);
}

/** Describes the step, a `p`. */
export function TourDescription({ render, ...props }: Loose<PartProps<'p'>>) {
  return renderElement('p', { 'data-slot': 'tour-description', ...props }, render);
}

export function TourFooter(props: ComponentProps<'div'>) {
  return <div data-slot="tour-footer" {...props} />;
}

/** Back and Next, at the end of the footer. */
export function TourActions(props: ComponentProps<'div'>) {
  return <div data-slot="tour-actions" {...props} />;
}

/**
 * Closes the tour before its end: it counts as dismissed. Also Esc. It is the popover's
 * Close, which a focus trap needs so that a touch screen reader can leave the step.
 */
export function TourSkip({ children = 'Skip', ...props }: TourButtonProps) {
  return (
    <PopoverClose render={<ButtonPart {...props} slot="tour-skip" />}>{children}</PopoverClose>
  );
}

/** The step before ("Back" by default); not on the first one. Also ←. */
export function TourBack({ children = 'Back', ...props }: TourButtonProps) {
  return <parts.Back render={<ButtonPart {...props} slot="tour-back" />}>{children}</parts.Back>;
}

/**
 * The next step ("Next" by default; the last one's is the caller's, "Done"); on the last one it
 * ends the tour as completed. Also →. Takes the focus.
 */
export function TourNext({ children = 'Next', ...props }: TourButtonProps) {
  return <parts.Next render={<ButtonPart {...props} slot="tour-next" />}>{children}</parts.Next>;
}
