import type { VariantProps } from 'tailwind-variants';

import { tv } from '#/utils/tv.js';

/*
 * How far a slide is from its resting place, either way: ui-sdk's `--carousel-item-progress`
 * runs from -1 a page behind to 1 a page ahead, on every frame of a scroll or a spring.
 */
const away = 'max(var(--carousel-item-progress,0),-1*var(--carousel-item-progress,0))';

/* What sits over the slides (`controls="overlay"`): above them, in their grid cell. */
const over = 'z-10 col-start-1 row-start-1';

/*
 * A button over a picture: an opaque surface even when hovered or pressed, where an outline
 * button's translucent grey would sink into a dark picture.
 */
const overButton = [over, 'bg-surface hover:bg-surface-muted active:bg-surface-muted'];

/**
 * The carousel: ui-sdk's slides that scroll natively and snap, with the kit's arrows, dots and
 * play button. Its parts share one grid cell with the viewport (`controls="overlay"`, over a
 * picture) or take a row under it (`below`, beside cards), wherever they are in the markup.
 *
 * What a project may set on the root: `--carousel-per-view` (slides in view, 1 by default; a
 * breakpoint may change it), `--carousel-gap` between slides and `--carousel-radius` of the
 * viewport.
 */
export const carouselStyles = tv({
  slots: {
    root: [
      'group/carousel grid min-w-0',
      '[--ui-carousel-per-view:var(--carousel-per-view,1)]',
      '[--ui-carousel-gap:var(--carousel-gap,--spacing(4))]',
      '[--ui-carousel-r:var(--carousel-radius,theme(--radius-lg))]',
    ],
    // The window that scrolls (ui-sdk writes its overflow and snapping inline), without a
    // scrollbar; it takes focus for the arrow keys. Vertical, it needs a height.
    viewport: [
      'col-start-1 row-start-1 min-h-0 min-w-0 [scrollbar-width:none] rounded-(--ui-carousel-r)',
      'focus-ring data-dragging:cursor-grabbing',
    ],
    content: 'flex gap-(--ui-carousel-gap) data-[orientation=vertical]:flex-col',
    // As wide as a view's share, the gaps between taken out (`--carousel-per-view`).
    item: [
      'min-h-0 min-w-0',
      'basis-[calc((100%-(var(--ui-carousel-per-view)-1)*var(--ui-carousel-gap))/var(--ui-carousel-per-view))]',
    ],
    // What the slide holds, which an effect moves: never the slide itself, which ui-sdk
    // measures (a looping carousel would wrap in the wrong place).
    body: 'h-full',
    arrow: [
      // Up and down when the slides go that way.
      'group-data-[orientation=vertical]/carousel:[&_svg]:rotate-90',
      // Mirrored right to left, where Previous is on the right; an up or down chevron, being
      // symmetric, stays as it is.
      'rtl:[&_svg]:-scale-x-100',
    ],
    previous: '',
    next: '',
    play: '',
    indicators: 'flex items-center gap-1.5 group-data-[orientation=vertical]/carousel:flex-col',
    // A dot, the current one a pill: its width grows as it is chosen.
    indicator: [
      'tap-target relative size-2 shrink-0 rounded-full bg-surface-inverse/30',
      'transition-[width,height,background-color] duration-normal ease-out',
      'focus-ring hover:bg-surface-inverse/50',
      'data-selected:w-5 data-selected:bg-surface-inverse',
      'group-data-[orientation=vertical]/carousel:data-selected:h-5 group-data-[orientation=vertical]/carousel:data-selected:w-2',
    ],
  },
  variants: {
    /**
     * Where Previous, Next, the dots and the play button go: over the slides (a picture), or
     * in a row under them (cards with text, which arrows over them would hide).
     */
    controls: {
      overlay: {
        root: 'grid-cols-1 grid-rows-1',
        previous: [
          overButton,
          'ms-3 self-center justify-self-start',
          'group-data-[orientation=vertical]/carousel:ms-0 group-data-[orientation=vertical]/carousel:mt-3 group-data-[orientation=vertical]/carousel:self-start group-data-[orientation=vertical]/carousel:justify-self-center',
        ],
        next: [
          overButton,
          'me-3 self-center justify-self-end',
          'group-data-[orientation=vertical]/carousel:me-0 group-data-[orientation=vertical]/carousel:mb-3 group-data-[orientation=vertical]/carousel:self-end group-data-[orientation=vertical]/carousel:justify-self-center',
        ],
        play: [overButton, 'me-3 mt-3 self-start justify-self-end'],
        // On a picture of any colour: the dots sit on a pill of the surface.
        indicators: [
          over,
          'mb-3 self-end justify-self-center rounded-full bg-surface-overlay/80 px-2.5 py-2 backdrop-blur-sm',
          'group-data-[orientation=vertical]/carousel:me-3 group-data-[orientation=vertical]/carousel:mb-0 group-data-[orientation=vertical]/carousel:self-center group-data-[orientation=vertical]/carousel:justify-self-end',
          'group-data-[orientation=vertical]/carousel:px-2 group-data-[orientation=vertical]/carousel:py-2.5',
        ],
      },
      below: {
        root: 'grid-cols-[auto_1fr_auto_auto] gap-x-2 gap-y-3',
        viewport: 'col-span-full',
        previous: 'col-start-1 row-start-2',
        indicators: 'col-start-2 row-start-2 justify-self-center',
        play: 'col-start-3 row-start-2',
        next: 'col-start-4 row-start-2',
      },
    },
    /**
     * How slides come and go as they scroll: `scale` shrinks and dims those leaving the view,
     * in step with the scroll (ui-sdk's `--carousel-item-progress`). Not under reduced motion.
     */
    effect: {
      none: {},
      scale: {
        item: 'overflow-clip',
        body: [
          `motion-safe:[scale:calc(1_-_0.08*${away})]`,
          `motion-safe:[opacity:calc(1_-_0.45*${away})]`,
        ],
      },
    },
  },
  defaultVariants: {
    controls: 'below',
    effect: 'none',
  },
});

export type CarouselStyles = VariantProps<typeof carouselStyles>;
