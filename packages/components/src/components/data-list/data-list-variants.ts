import type { Extended } from '#/styles/extension.js';
import type { VariantOf } from '#/variants/variant-of.js';

/** Each axis's values, for the playground's controls. */
export const dataListVariants = {
  orientation: ['vertical', 'horizontal'],
  size: ['sm', 'md', 'lg'],
} as const;

/** Each label above its value (`vertical`, the default) or beside it (`horizontal`). */
export type DataListOrientation = VariantOf<
  'dataList',
  'orientation',
  (typeof dataListVariants.orientation)[number]
>;

/** The type and the gaps: md by default, or a size the app added (`ThemeExtensions`). */
export type DataListSize = VariantOf<
  'dataList',
  'size',
  Extended<(typeof dataListVariants.size)[number], 'dataListSize'>
>;
