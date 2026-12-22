import type { VariantOf } from '#/variants/variant-of.js';

/*
 * The chart's axes, apart from chart-points.tsx: that file is a client module, and a server
 * component (the playground's catalog) gets only a reference from it, not the lists.
 */

/** Each axis's values, for the playground's controls. */
export const chartVariants = {
  highlight: ['line', 'band'],
} as const;

/**
 * What a hovered or focused point shows across the plot: a line through its values (a line
 * chart), or its whole band tinted (a column or bar chart's group).
 */
export type ChartHighlight = VariantOf<
  'chart',
  'highlight',
  (typeof chartVariants.highlight)[number]
>;
