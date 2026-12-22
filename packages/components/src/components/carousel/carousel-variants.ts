import type { VariantOf } from '#/variants/variant-of.js';

/*
 * Carousel's axes, apart from carousel.tsx: that file is a client module, and a server component
 * (the playground's catalog) gets only a reference from it, not the lists.
 */

/** Each axis's values, for the playground's controls. */
export const carouselVariants = {
  controls: ['overlay', 'below'],
  effect: ['none', 'scale'],
} as const;

/**
 * Where Previous, Next, the dots and the play button go: over the slides (a picture), or in a
 * row under them (cards with text, which arrows over them would hide).
 */
export type CarouselControls = VariantOf<
  'carousel',
  'controls',
  (typeof carouselVariants.controls)[number]
>;

/**
 * How slides come and go as they scroll: `scale` shrinks and dims those leaving the view, in
 * step with the scroll. Not under reduced motion.
 */
export type CarouselEffect = VariantOf<
  'carousel',
  'effect',
  (typeof carouselVariants.effect)[number]
>;
