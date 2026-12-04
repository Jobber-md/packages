/*
 * Where a chart's marks sit, without React: in percent of the plot's box. A chart drawn
 * this way renders on the server at its final shape whatever the width, and nothing is
 * measured in the browser. Categories along x (dates, attempts) take equal bands, each
 * mark in the middle of its band; values along y run from `min` at the bottom to `max`.
 */

/** The ticks of a 0–100 % axis. */
export const PERCENT_TICKS = [0, 20, 40, 60, 80, 100] as const;

/**
 * The ticks of an axis that counts from 0 up to at least `max`: as near `count` steps as a
 * step of 1, 2, 2.5 or 5 times a power of ten gives (`integer` leaves out 2.5 and steps under 1, for counts of
 * calls), and the axis's top, the last tick. A `max` of 0 or less still gets an axis, 0–1.
 *
 * ```ts
 * valueTicks(37) // { max: 40, ticks: [0, 10, 20, 30, 40] }
 * ```
 */
export function valueTicks(max: number, { count = 4, integer = false } = {}) {
  const top = Number.isFinite(max) && max > 0 ? max : 1;
  const rough = top / Math.max(count, 1);
  const power = 10 ** Math.floor(Math.log10(rough));
  const candidates = (integer ? [1, 2, 5, 10] : [1, 2, 2.5, 5, 10]).map((factor) =>
    integer ? Math.max(1, Math.round(factor * power)) : factor * power,
  );
  // The step whose number of steps up to the top comes nearest `count`; the smaller on a tie.
  const step = candidates.reduce((best, candidate) =>
    Math.abs(Math.ceil(top / candidate - 1e-9) - count) <
    Math.abs(Math.ceil(top / best - 1e-9) - count)
      ? candidate
      : best,
  );
  const last = Math.ceil(top / step - 1e-9) * step;
  // Rounded to the step's own decimals: 0.1 + 0.2 isn't 0.3 in floating point.
  const decimals = Math.max(0, -Math.floor(Math.log10(step)) + 1);
  const ticks = Array.from({ length: Math.round(last / step) + 1 }, (_, index) =>
    Number((index * step).toFixed(decimals)),
  );

  return { max: Number(last.toFixed(decimals)), ticks };
}

/** The middle of the `index`-th of `count` categories, in percent of the plot's width. */
export function categoryPosition(index: number, count: number) {
  return ((index + 0.5) / Math.max(count, 1)) * 100;
}

/** How high `value` sits between `min` and `max`, in percent of the plot's height, 0 at the bottom. */
export function valuePosition(value: number, max = 100, min = 0) {
  if (max === min) {
    return 0;
  }

  return Math.min(Math.max(((value - min) / (max - min)) * 100, 0), 100);
}

/**
 * An SVG path through one value per category, in a 100 × 100 box (y down), broken where a
 * value is missing. A value alone between two gaps draws nothing here: its dot shows it.
 */
export function linePath(values: readonly (number | null)[], max = 100, min = 0) {
  const segments: string[] = [];
  let open = false;

  values.forEach((value, index) => {
    if (value === null) {
      open = false;

      return;
    }

    const x = categoryPosition(index, values.length).toFixed(2);
    const y = (100 - valuePosition(value, max, min)).toFixed(2);

    segments.push(`${open ? 'L' : 'M'}${x} ${y}`);
    open = true;
  });

  return segments.join(' ');
}

/*
 * How many category labels fit across the plot, by its width (a container query on
 * ChartPlot), about one per 72px. Each class is written out, so Tailwind finds it.
 */
const LABEL_ROOM = [
  { labels: 4, show: 'inline', hide: 'hidden' },
  { labels: 5, show: '@sm/chart-plot:inline', hide: '@sm/chart-plot:hidden' },
  { labels: 7, show: '@lg/chart-plot:inline', hide: '@lg/chart-plot:hidden' },
  { labels: 9, show: '@2xl/chart-plot:inline', hide: '@2xl/chart-plot:hidden' },
  { labels: 12, show: '@4xl/chart-plot:inline', hide: '@4xl/chart-plot:hidden' },
  { labels: 16, show: '@6xl/chart-plot:inline', hide: '@6xl/chart-plot:hidden' },
] as const;

/**
 * Whether the `index`-th of `count` category labels shows, as classes for each plot width:
 * every label while they fit, else every second, third… from the first, evenly.
 */
export function categoryLabelClasses(index: number, count: number) {
  return LABEL_ROOM.map(({ labels, show, hide }) => {
    const step = Math.max(Math.ceil(count / labels), 1);

    return index % step === 0 ? show : hide;
  });
}
