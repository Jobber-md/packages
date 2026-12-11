/** Each axis's values, for the playground's controls. */
export const dataListVariants = {
  orientation: ['vertical', 'horizontal'],
  size: ['sm', 'md', 'lg'],
} as const;

/** Each label above its value (`vertical`, the default) or beside it (`horizontal`). */
export type DataListOrientation = (typeof dataListVariants.orientation)[number];

/** The type and the gaps: md by default. */
export type DataListSize = (typeof dataListVariants.size)[number];
