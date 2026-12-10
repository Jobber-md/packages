'use client';

import * as Sdk from '@ui-sdk/react/popover';
import { createParts, usePart, usePrimitive } from '@ui-sdk/react/primitive';
import type { PartProps } from '@ui-sdk/react/primitive';
import { useState, useSyncExternalStore } from 'react';
import type { ComponentProps, ReactNode } from 'react';
import { createPortal } from 'react-dom';

import { Button } from '#/components/button/index.js';
import type { ButtonProps } from '#/components/button/index.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { withSlot } from '#/sdk/with-slot.js';
import { cn, mergeClass } from '#/utils/cn.js';

import { tour } from './tour.core.js';
import type { TourContentState, TourOptions, TourOutcome } from './tour.core.js';
import { tourStyles } from './tour.styles.js';

const styles = tourStyles();

const parts = createParts(tour, {
  spotlight: 'div',
  header: 'div',
  back: 'button',
  next: 'button',
});

/** A tour's button: its look is the part's own; its children plain, as TourSkip's are Close's. */
export type TourButtonProps = Omit<ButtonProps, 'variant' | 'tone' | 'children'> & {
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
 * What it does is `tour` (tour.core.ts); the step is ui-sdk's Popover without a trigger, in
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
        <Sdk.Popover
          open={open}
          // Tab stays in the step; the page still scrolls and takes clicks, except on a modal
          // step, whose spotlight takes them.
          modal="trap-focus"
          // Nothing ends the tour on its own: a press on the page or focus leaving leave the
          // step where it is. Esc (Back on Android) and Skip end it.
          dismissible={false}
          onDismissAttempt={({ reason }) => {
            if (reason === 'escape-key' || reason === 'back') {
              handle.api.dismiss();
            }
          }}
          onOpenChange={(next, details) => {
            if (!next && details.reason === 'close-press') {
              handle.api.dismiss();
            }
          }}
        >
          {options.pending ? held : children}
        </Sdk.Popover>
      ),
    },
  );
}

/** The popup's props: a div's, and where an anchored step stands beside its element. */
export type TourContentProps = Loose<PartProps<'div', TourContentState>> &
  Pick<
    Loose<ComponentProps<typeof Sdk.PopoverContent>>,
    'side' | 'align' | 'sideOffset' | 'alignOffset' | 'collisionPadding'
  >;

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
  className,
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
      ...defined(props),
      className: mergeClass(styles.popup(), className),
      render: (partProps, state) => (
        <Sdk.PopoverContent
          {...partProps}
          // A slot of its own, not the popover's: popover.css draws `popover-content`.
          render={withSlot('tour-content', 'div', undefined)}
          anchor={state.anchor}
          initialFocus={state.next}
          collisionPadding={collisionPadding}
          {...(state.layout === 'anchored'
            ? { side, align, sideOffset, ...(alignOffset === undefined ? {} : { alignOffset }) }
            : placements[state.layout])}
        />
      ),
    },
  );
}

const noSubscription = () => () => {};

/**
 * The whole page dimmed, square to the screen's edges, with a hole over the step's element
 * and the focus colour round it (tour.core.ts draws it).
 *
 * In `<body>`, not in the top layer: the step, in the top layer, is above it without a
 * z-index, and so is a menu or a tooltip the page opens on a step that lets it be used. Two
 * elements shown into the top layer one by one stack in the order they were last shown, and
 * a second run of an effect (Strict Mode) would put the dimming over the step; as a layer of
 * ui-sdk's (`bindLayer`) it would also take the step's Esc and outside presses. Not on the
 * server, which has no `<body>` to portal to.
 */
export function TourSpotlight({ className, ...props }: Loose<PartProps<'div'>>) {
  const inBrowser = useSyncExternalStore(
    noSubscription,
    () => true,
    () => false,
  );

  if (!inBrowser) {
    return null;
  }

  return createPortal(
    <parts.Spotlight {...defined(props)} className={mergeClass(styles.spotlight(), className)}>
      <span className={styles.ring()} />
    </parts.Spotlight>,
    document.body,
  );
}

/** The step's texts, read out as each step comes; they fade in. */
export function TourHeader({
  className,
  children,
  ...props
}: Loose<Omit<PartProps<'div'>, 'children'>> & { children?: ReactNode }) {
  return (
    <parts.Header {...defined(props)} className={mergeClass(styles.header(), className)}>
      {/* New for every step, so the step's text fades in. */}
      {({ step }) => (
        <div key={step} className={styles.text()}>
          {children}
        </div>
      )}
    </parts.Header>
  );
}

/** "2 / 5": where in the tour the step is; the text is the app's. */
export function TourProgress({ className, ...props }: ComponentProps<'p'>) {
  return <p data-slot="tour-progress" className={cn(styles.progress(), className)} {...props} />;
}

/** Names the step, an `h2`. */
export function TourTitle({
  className,
  render,
  ...props
}: Loose<ComponentProps<typeof Sdk.PopoverTitle>>) {
  return (
    <Sdk.PopoverTitle
      className={mergeClass(styles.title(), className)}
      {...defined(props)}
      render={withSlot('tour-title', 'h2', render)}
    />
  );
}

/** Describes the step, a `p`. */
export function TourDescription({
  className,
  render,
  ...props
}: Loose<ComponentProps<typeof Sdk.PopoverDescription>>) {
  return (
    <Sdk.PopoverDescription
      className={mergeClass(styles.description(), className)}
      {...defined(props)}
      render={withSlot('tour-description', 'p', render)}
    />
  );
}

export function TourFooter({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="tour-footer" className={cn(styles.footer(), className)} {...props} />;
}

/** Back and Next, at the end of the footer. */
export function TourActions({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="tour-actions" className={cn(styles.actions(), className)} {...props} />;
}

/**
 * Closes the tour before its end: it counts as dismissed. Also Esc. It is the popover's
 * Close, which a focus trap needs so that a touch screen reader can leave the step.
 */
export function TourSkip({ children = 'Skip', ...props }: TourButtonProps) {
  return (
    <Sdk.PopoverClose
      render={<Button variant="ghost" tone="neutral" size="sm" {...defined(props)} />}
    >
      {children}
    </Sdk.PopoverClose>
  );
}

/** The step before ("Back" by default); not on the first one. Also ←. */
export function TourBack({ children = 'Back', ...props }: TourButtonProps) {
  return (
    <parts.Back render={<Button variant="outline" tone="neutral" size="sm" {...props} />}>
      {children}
    </parts.Back>
  );
}

/**
 * The next step ("Next" by default; the last one's is the caller's, "Done"); on the last one it
 * ends the tour as completed. Also →. Takes the focus.
 */
export function TourNext({ children = 'Next', ...props }: TourButtonProps) {
  return <parts.Next render={<Button size="sm" {...props} />}>{children}</parts.Next>;
}
