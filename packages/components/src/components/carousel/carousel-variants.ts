/*
 * Carousel's axes, apart from carousel.tsx: that file is a client module, and a server component
 * (the playground's catalog) gets only a reference from it, not the lists.
 */

/**
 * Where Previous, Next, the dots and the play button go: over the slides (a picture), or in a
 * row under them (cards with text, which arrows over them would hide).
 */
export type CarouselControls = 'overlay' | 'below';

/**
 * How slides come and go as they scroll: `scale` shrinks and dims those leaving the view, in
 * step with the scroll. Not under reduced motion.
 */
export type CarouselEffect = 'none' | 'scale';

/** Each axis's values, for the playground's controls. */
export const carouselVariants = {
  controls: ['overlay', 'below'],
  effect: ['none', 'scale'],
} as const;
