/** How many category colours the theme gives charts (--chart-1 … --chart-6). */
export const CHART_SERIES_COLORS = 6;

/** How many steps the theme's sequential scale has (--chart-seq-1 … --chart-seq-5). */
export const CHART_SEQUENTIAL_STEPS = 5;

/**
 * The colour of the series at `index` (0 first), one paint for its line, its legend
 * swatch and its tooltip. Categories only: a series that means something ("passed")
 * takes its role, `var(--bg-success)`.
 */
export function chartSeriesColor(index: number): string {
  const step =
    ((Math.trunc(index) % CHART_SERIES_COLORS) + CHART_SERIES_COLORS) % CHART_SERIES_COLORS;

  return `var(--chart-${step + 1})`;
}

/**
 * The sequential scale's colour for `value` out of `max`: the share of
 * `max` rounded up to one of five steps, from the lightest to the primary fill. Anything
 * above zero is at least the first step, `max` and over is the last; nothing (0, a missing
 * value) is not on the scale, and the page shows it as such.
 */
export function chartSequentialColor(value: number, max: number): string {
  const share = max > 0 ? value / max : 0;
  const step = Math.min(
    CHART_SEQUENTIAL_STEPS,
    Math.max(1, Math.ceil(share * CHART_SEQUENTIAL_STEPS - 1e-9)),
  );

  return `var(--chart-seq-${step})`;
}
