/* What a Progress and a Meter share: where a value sits between two ends, and how it reads. */

/** `Intl.NumberFormat` options, or a function of the value. */
export type GaugeFormat = Intl.NumberFormatOptions | ((value: number) => string);

/** The number given, or the fallback for none, `NaN` and the infinities. */
export function finite(value: number | undefined, fallback: number) {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

/** As a share of 100 for a style, without the tail of a division. */
export function roundPercent(percent: number) {
  return Math.round(percent * 1e4) / 1e4;
}

/**
 * A percent style (the default) reads where the value sits, `percent` of the way; any other
 * reads the value itself.
 */
export function formatGauge(
  value: number,
  percent: number,
  locale: string,
  given: GaugeFormat | undefined,
) {
  if (typeof given === 'function') {
    return given(value);
  }

  if (given && given.style !== 'percent') {
    return new Intl.NumberFormat(locale, given).format(value);
  }

  return new Intl.NumberFormat(locale, given ?? { style: 'percent' }).format(percent / 100);
}
