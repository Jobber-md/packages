import type { SlotVariant } from '#/variants/variant-of.js';

/**
 * What hovering or focusing a point shows across the plot, by the app's names: say, a `line` or a
 * `band`.
 */
export type ChartPointVariant = SlotVariant<'chart-point-crosshair', 'variant'>;
