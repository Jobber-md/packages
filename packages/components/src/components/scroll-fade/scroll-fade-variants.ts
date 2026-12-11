/** Each axis's values, for the playground's controls. */
export const scrollFadeVariants = {
  orientation: ['horizontal', 'vertical'],
} as const;

/** The axis it scrolls along: horizontal by default. */
export type ScrollFadeOrientation = (typeof scrollFadeVariants.orientation)[number];
