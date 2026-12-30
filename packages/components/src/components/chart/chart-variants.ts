import type { SlotVariant } from '#/variants/variant-of.js';

/**
 * What hovering or focusing a point shows across the plot, by the app's names: a `line` in the
 * theme, or the `band` tinted.
 */
export type ChartPointVariant = SlotVariant<'chart-point-crosshair', 'variant'>;
