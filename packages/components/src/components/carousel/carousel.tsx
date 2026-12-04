'use client';

import * as Sdk from '@ui-sdk/react/carousel';
import { ChevronLeftIcon, ChevronRightIcon, PauseIcon, PlayIcon } from 'lucide-react';
import { createContext, use } from 'react';
import type { ComponentProps } from 'react';

import { iconButtonStyles } from '#/components/icon-button/icon-button.styles.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { cn, mergeClass } from '#/utils/cn.js';
import { variantCache } from '#/utils/variant-cache.js';

import { carouselStyles } from './carousel.styles.js';
import type { CarouselStyles } from './carousel.styles.js';

export { createCarouselController } from '@ui-sdk/react/carousel';
export type {
  CarouselAlign,
  CarouselController,
  CarouselOrientation,
  CarouselPageChangeReason,
  CarouselPlayingChangeReason,
  CarouselSlidesPerPage,
} from '@ui-sdk/react/carousel';

/** One look's styles, made once and kept, so the root's re-render doesn't re-render its parts. */
const lookOf = variantCache(carouselStyles);

const CarouselLookContext = createContext(lookOf());

/* Whether a step pages several slides (`slidesPerPage` other than 1): the arrows' names say "page". */
const ByPageContext = createContext(false);

/* Previous, Next and the play button: a small round icon button, on a picture or beside cards. */
const control = iconButtonStyles({
  variant: 'outline',
  tone: 'neutral',
  size: 'sm',
  rounded: 'full',
});

type SdkCarouselProps = ComponentProps<typeof Sdk.Carousel>;

/** Its name, as a carousel has no text of its own: "Featured products". */
type CarouselName = { 'aria-label': string } | { 'aria-labelledby': string };

export type CarouselProps = Loose<SdkCarouselProps> & CarouselStyles & CarouselName;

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
 * The look goes on the root: `controls` puts the arrows and dots over the slides or in a row
 * under them, `effect="scale"` shrinks and dims slides as they leave. How many slides show is
 * `--carousel-per-view` on the root (`className="[--carousel-per-view:1] md:[--carousel-per-view:3]"`),
 * the gap `--carousel-gap`. Vertical (`orientation="vertical"`), the viewport needs a height.
 * Each slide is named by its place ("2 of 5") unless it has an `aria-label` of its own.
 */
export function Carousel({ controls, effect, className, ...props }: CarouselProps) {
  const look = lookOf({ controls, effect });

  return (
    <CarouselLookContext value={look}>
      <ByPageContext value={props.slidesPerPage !== undefined && props.slidesPerPage !== 1}>
        <Sdk.Carousel
          {...defined<SdkCarouselProps>(props)}
          className={mergeClass(look.root(), className)}
        />
      </ByPageContext>
    </CarouselLookContext>
  );
}

/** The window the slides scroll in; focused, the arrow keys page. */
export function CarouselViewport({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.CarouselViewport>>) {
  const look = use(CarouselLookContext);

  return (
    <Sdk.CarouselViewport {...defined(props)} className={mergeClass(look.viewport(), className)} />
  );
}

/** The row of slides (a column when vertical), `--carousel-gap` apart. */
export function CarouselContent({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.CarouselContent>>) {
  const look = use(CarouselLookContext);

  return (
    <Sdk.CarouselContent {...defined(props)} className={mergeClass(look.content(), className)} />
  );
}

/**
 * A slide, a view's share wide (`--carousel-per-view`). Its children sit in a body of their
 * own, which the effect moves, so the slide itself keeps still where ui-sdk measures it.
 */
export function CarouselItem({
  className,
  children,
  ...props
}: Loose<ComponentProps<typeof Sdk.CarouselItem>>) {
  const look = use(CarouselLookContext);

  return (
    <Sdk.CarouselItem {...defined(props)} className={mergeClass(look.item(), className)}>
      {typeof children === 'function' ? (
        (state) => (
          <div data-slot="carousel-item-body" className={look.body()}>
            {children(state)}
          </div>
        )
      ) : (
        <div data-slot="carousel-item-body" className={look.body()}>
          {children}
        </div>
      )}
    </Sdk.CarouselItem>
  );
}

type SdkPreviousProps = ComponentProps<typeof Sdk.CarouselPrevious>;

/**
 * The previous page: a round button with a chevron (up when vertical, mirrored right to left).
 * At the start it stays focusable and does nothing (`aria-disabled`). Its name says what it
 * pages: "Previous slide" by default, "Previous page" with several to a page.
 */
export function CarouselPrevious({
  className,
  children,
  'aria-label': given,
  ...props
}: Loose<SdkPreviousProps>) {
  const look = use(CarouselLookContext);
  const label = given ?? (use(ByPageContext) ? 'Previous page' : 'Previous slide');

  return (
    <Sdk.CarouselPrevious
      {...defined(props)}
      aria-label={label}
      className={mergeClass(cn(control, look.arrow(), look.previous()), className)}
    >
      {children ?? <ChevronLeftIcon aria-hidden />}
    </Sdk.CarouselPrevious>
  );
}

/** The next page, as CarouselPrevious: "Next slide" by default, "Next page" by pages. */
export function CarouselNext({
  className,
  children,
  'aria-label': given,
  ...props
}: Loose<ComponentProps<typeof Sdk.CarouselNext>>) {
  const look = use(CarouselLookContext);
  const label = given ?? (use(ByPageContext) ? 'Next page' : 'Next slide');

  return (
    <Sdk.CarouselNext
      {...defined(props)}
      aria-label={label}
      className={mergeClass(cn(control, look.arrow(), look.next()), className)}
    >
      {children ?? <ChevronRightIcon aria-hidden />}
    </Sdk.CarouselNext>
  );
}

/**
 * The dots, a tablist: one tab stop on the current page's, the arrows move between them. For
 * dots of your own (thumbnails), `CarouselIndicatorGroup` and `CarouselIndicator`.
 */
export function CarouselIndicatorGroup({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.CarouselIndicatorGroup>>) {
  const look = use(CarouselLookContext);

  return (
    <Sdk.CarouselIndicatorGroup
      {...defined(props)}
      className={mergeClass(look.indicators(), className)}
    />
  );
}

/** A dot for a page, the current one a pill. It has no text: give it an `aria-label`. */
export function CarouselIndicator({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.CarouselIndicator>> & { 'aria-label': string }) {
  const look = use(CarouselLookContext);

  return (
    <Sdk.CarouselIndicator
      {...defined(props)}
      className={mergeClass(look.indicator(), className)}
    />
  );
}

export type CarouselIndicatorsProps = Omit<
  Loose<ComponentProps<typeof Sdk.CarouselIndicatorGroup>>,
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
  Omit<ComponentProps<typeof Sdk.CarouselPlayToggle>, 'render' | 'children'>
> & {
  /** Its name while stopped: "Play slides" by default. */
  playLabel?: string | undefined;
  /** Its name while rotating: "Pause slides" by default. */
  pauseLabel?: string | undefined;
};

/** Starts and stops the rotation: a round button, a pause or a play mark as it is. */
export function CarouselPlayToggle({
  className,
  playLabel = 'Play slides',
  pauseLabel = 'Pause slides',
  ...props
}: CarouselPlayToggleProps) {
  const look = use(CarouselLookContext);

  return (
    <Sdk.CarouselPlayToggle
      {...defined(props)}
      // Its name follows the rotation, which only the part's state knows.
      render={(partProps, state) => (
        <button {...partProps} aria-label={state.playing ? pauseLabel : playLabel} />
      )}
      className={mergeClass(cn(control, look.play()), className)}
    >
      {(state) => (state.playing ? <PauseIcon aria-hidden /> : <PlayIcon aria-hidden />)}
    </Sdk.CarouselPlayToggle>
  );
}
