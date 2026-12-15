import type { Extended } from '#/styles/extension.js';

/** Each axis's values, for the playground's controls. */
export const dataListVariants = {
  orientation: ['vertical', 'horizontal'],
  size: ['sm', 'md', 'lg'],
} as const;

/** Each label above its value (`vertical`, the default) or beside it (`horizontal`). */
export type DataListOrientation = (typeof dataListVariants.orientation)[number];

/** The type and the gaps: md by default, or a size the app added (`ThemeExtensions`). */
export type DataListSize = Extended<(typeof dataListVariants.size)[number], 'dataListSize'>;
