import type { Extended } from '#/styles/extension.js';

/** Each axis's values, for the playground's controls. */
export const cardVariants = {
  variant: ['outline', 'plain'],
  size: ['flush', 'sm', 'md', 'lg'],
  align: ['start', 'center'],
  heading: ['md', 'lg'],
} as const;

export type CardVariant = (typeof cardVariants.variant)[number];

/** Its padding and gap, or a size the app added (`ThemeExtensions`). */
export type CardSize = Extended<(typeof cardVariants.size)[number], 'cardSize'>;

/** Its header and footer at the start (the default) or in the middle. */
export type CardAlign = (typeof cardVariants.align)[number];

/** A title's heading: a section's (`md`, the default) or a page's own (`lg`). */
export type CardHeading = (typeof cardVariants.heading)[number];
