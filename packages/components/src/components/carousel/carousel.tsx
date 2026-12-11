'use client';

import * as Headless from '@ui-sdk/react/carousel';
import { ChevronLeftIcon, ChevronRightIcon, PauseIcon, PlayIcon } from 'lucide-react';
import { createContext, use } from 'react';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';

import type { CarouselControls, CarouselEffect } from './carousel-variants.js';

export { createCarouselController } from '@ui-sdk/react/carousel';
export type {
  CarouselAlign,
  CarouselController,
  CarouselOrientation,
  CarouselPageChangeReason,
  CarouselPlayingChangeReason,
  CarouselSlidesPerPage,
} from '@ui-sdk/react/carousel';

/* Whether a step pages several slides (`slidesPerPage` other than 1): the arrows' names say "page". */
const ByPageContext = createContext(false);

type HeadlessCarouselProps = ComponentProps<typeof Headless.Carousel>;

/** Its name, as a carousel has no text of its own: "Featured products". */
type CarouselName = { 'aria-label': string } | { 'aria-labelledby': string };

export type CarouselProps = Loose<HeadlessCarouselProps> &
  CarouselName & {
    /**
     * Where Previous, Next, the dots and the play button go: in a row under the slides (`below`,
     * the default, beside cards with text) or over them (`overlay`, a picture).
     */
    controls?: CarouselControls | undefined;
    /** How slides come and go as they scroll: `scale` shrinks and dims those leaving. */
    effect?: CarouselEffect | undefined;
  };

/**
 * Slides shown a view at a time, on ui-sdk's Carousel: the slides scroll natively and snap, so
 * a finger, a trackpad and the wheel page them, and a mouse drags them; Previous, Next, the
 * arrow keys in the viewport (Home, End) and the dots page them too. `loop` goes round,
 * `slidesPerPage` pages several at once, `defaultPlaying` rotates on its own every `interval`
 * (stopped by focus or a step, paused on hover, never started under reduced motion), and a
 * controller (`createCarouselController()`) pages it from anywhere.
 *
 * ```tsx
 * <Carousel aria-label="Featured products" controls="overlay" loop>
 *   <CarouselViewport>
 *     <CarouselContent>
 *       {products.map((product) => (
 *         <CarouselItem key={product.id}>…</CarouselItem>
 *       ))}
 *     </CarouselContent>
 *   </CarouselViewport>
 *   <CarouselPrevious />
 *   <CarouselNext />
 *   <CarouselIndicators count={products.length} />
 * </Carousel>
 * ```
 *
 * The look goes on the root, as `data-controls` and `data-effect` its parts read in CSS
 * (carousel.css): `controls` puts the arrows and dots over the slides or in a row under them,
 * `effect="scale"` shrinks and dims slides as they leave. How many slides show is
 * `--carousel-per-view` on the root (`className="[--carousel-per-view:1] md:[--carousel-per-view:3]"`),
 * the gap `--carousel-gap`. Vertical (`orientation="vertical"`), the viewport needs a height.
 * Each slide is named by its place ("2 of 5") unless it has an `aria-label` of its own.
 */
export function Carousel({ controls = 'below', effect = 'none', ...props }: CarouselProps) {
  return (
    <ByPageContext value={props.slidesPerPage !== undefined && props.slidesPerPage !== 1}>
      <Headless.Carousel
        {...defined<HeadlessCarouselProps>(props)}
        data-controls={controls}
        data-effect={effect}
      />
    </ByPageContext>
  );
}

/** The window the slides scroll in; focused, the arrow keys page. */
export function CarouselViewport(props: Loose<ComponentProps<typeof Headless.CarouselViewport>>) {
  return <Headless.CarouselViewport {...defined(props)} />;
}

/** The row of slides (a column when vertical), `--carousel-gap` apart. */
export function CarouselContent(props: Loose<ComponentProps<typeof Headless.CarouselContent>>) {
  return <Headless.CarouselContent {...defined(props)} />;
}

/**
 * A slide, a view's share wide (`--carousel-per-view`). Its children sit in a body of their
 * own, which the effect moves, so the slide itself keeps still where ui-sdk measures it.
 */
export function CarouselItem({
  children,
  ...props
}: Loose<ComponentProps<typeof Headless.CarouselItem>>) {
  return (
    <Headless.CarouselItem {...defined(props)}>
      {typeof children === 'function' ? (
        (state) => <div data-slot="carousel-item-body">{children(state)}</div>
      ) : (
        <div data-slot="carousel-item-body">{children}</div>
      )}
    </Headless.CarouselItem>
  );
}

type HeadlessPreviousProps = ComponentProps<typeof Headless.CarouselPrevious>;

/**
 * The previous page: a round button with a chevron (up when vertical, mirrored right to left).
 * At the start it stays focusable and does nothing (`aria-disabled`). Its name says what it
 * pages: "Previous slide" by default, "Previous page" with several to a page.
 */
export function CarouselPrevious({
  children,
  'aria-label': given,
  ...props
}: Loose<HeadlessPreviousProps>) {
  const label = given ?? (use(ByPageContext) ? 'Previous page' : 'Previous slide');

  return (
    <Headless.CarouselPrevious {...defined(props)} aria-label={label}>
      {children ?? <ChevronLeftIcon aria-hidden />}
    </Headless.CarouselPrevious>
  );
}

/** The next page, as CarouselPrevious: "Next slide" by default, "Next page" by pages. */
export function CarouselNext({
  children,
  'aria-label': given,
  ...props
}: Loose<ComponentProps<typeof Headless.CarouselNext>>) {
  const label = given ?? (use(ByPageContext) ? 'Next page' : 'Next slide');

  return (
    <Headless.CarouselNext {...defined(props)} aria-label={label}>
      {children ?? <ChevronRightIcon aria-hidden />}
    </Headless.CarouselNext>
  );
}

/**
 * The dots, a tablist: one tab stop on the current page's, the arrows move between them. For
 * dots of your own (thumbnails), `CarouselIndicatorGroup` and `CarouselIndicator`.
 */
export function CarouselIndicatorGroup(
  props: Loose<ComponentProps<typeof Headless.CarouselIndicatorGroup>>,
) {
  return <Headless.CarouselIndicatorGroup {...defined(props)} />;
}

/** A dot for a page, the current one a pill. It has no text: give it an `aria-label`. */
export function CarouselIndicator(
  props: Loose<ComponentProps<typeof Headless.CarouselIndicator>> & { 'aria-label': string },
) {
  return <Headless.CarouselIndicator {...defined(props)} />;
}

export type CarouselIndicatorsProps = Omit<
  Loose<ComponentProps<typeof Headless.CarouselIndicatorGroup>>,
  'children'
> & {
  /**
   * How many slides there are: the dots render on the server too, and those past the page
   * count hide themselves. Without it they come once the carousel has measured its pages.
   */
  count?: number | undefined;
  /** A dot's name: "Slide 2" by default. */
  label?: ((page: number) => string) | undefined;
};

/** A dot per page, in their group: "Choose a slide" and "Slide 2" by default. */
export function CarouselIndicators({
  count,
  label = (page) => `Slide ${String(page)}`,
  'aria-label': groupLabel = 'Choose a slide',
  ...props
}: CarouselIndicatorsProps) {
  return (
    <CarouselIndicatorGroup {...props} aria-label={groupLabel}>
      {(state) =>
        Array.from({ length: count ?? state.pageCount ?? 0 }, (_, index) => (
          <CarouselIndicator key={index} page={index + 1} aria-label={label(index + 1)} />
        ))
      }
    </CarouselIndicatorGroup>
  );
}

export type CarouselPlayToggleProps = Loose<
  Omit<ComponentProps<typeof Headless.CarouselPlayToggle>, 'render' | 'children'>
> & {
  /** Its name while stopped: "Play slides" by default. */
  playLabel?: string | undefined;
  /** Its name while rotating: "Pause slides" by default. */
  pauseLabel?: string | undefined;
};

/** Starts and stops the rotation: a round button, a pause or a play mark as it is. */
export function CarouselPlayToggle({
  playLabel = 'Play slides',
  pauseLabel = 'Pause slides',
  ...props
}: CarouselPlayToggleProps) {
  return (
    <Headless.CarouselPlayToggle
      {...defined(props)}
      // Its name follows the rotation, which only the part's state knows.
      render={(partProps, state) => (
        <button {...partProps} aria-label={state.playing ? pauseLabel : playLabel} />
      )}
    >
      {(state) => (state.playing ? <PauseIcon aria-hidden /> : <PlayIcon aria-hidden />)}
    </Headless.CarouselPlayToggle>
  );
}
