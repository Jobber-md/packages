'use client';

import { renderElement } from '@ui-sdk/react/primitive';
import type { PartProps } from '@ui-sdk/react/primitive';
import { createContext, use, useId } from 'react';

import { useLocale } from '#/locale/locale.js';
import { withLook } from '#/sdk/look.js';
import type { Loose } from '#/sdk/loose.js';
import { finite, formatGauge, roundPercent } from '#/utils/gauge.js';
import type { GaugeFormat } from '#/utils/gauge.js';
import type { Look } from '#/variants/variant-of.js';

export type MeterState = {
  /** The value, as given. */
  value: number;
  /** Where the value sits between `min` and `max`, from 0 to 100. */
  percent: number;
};

export type MeterValueState = MeterState & {
  /** The formatted value ("40%"). */
  text: string;
};

type ValueLabelDetails = { formatted: string; percent: number; min: number; max: number };

export type MeterProps = Loose<PartProps<'div', MeterState>> &
  Look<'meter'> & {
    /**
     * The reading, between `min` and `max`. Outside them the fill, the percentage and
     * `aria-valuenow` stop at the end, while the state keeps the value as given.
     */
    value: number;
    /** The lowest value: 0 by default. */
    min?: number | undefined;
    /** The highest value: 100 by default. */
    max?: number | undefined;
    /**
     * How the value reads, for screen readers and MeterValue: `Intl.NumberFormat` options, or a
     * function of the value. A percent style (the default) shows where the value sits between `min`
     * and `max`; any other shows the value itself (`{ style: 'unit', unit: 'gigabyte' }`).
     */
    format?: GaugeFormat | undefined;
    /** The locale the value is formatted in, over the LocaleProvider's. */
    locale?: string | undefined;
    /** What a screen reader hears for the value when the formatted one says too little: "3 of 12 seats". */
    getValueLabel?: ((value: number, details: ValueLabelDetails) => string) | undefined;
  };

type MeterContextValue = { labelId: string; state: MeterState; text: string };

const MeterContext = createContext<MeterContextValue | null>(null);

function useMeter(part: string): MeterContextValue {
  const meter = use(MeterContext);

  if (!meter) {
    throw new Error(`${part} goes inside a Meter.`);
  }

  return meter;
}

/**
 * A reading within a known range (storage used, a score), as a bar under its label and value, with
 * the `meter` role, its range and the formatted value; for work under way, a Progress. No ui-sdk
 * part: the state is the props', so the parts read it from the root as they render; the root's
 * `--meter-value` is for anything else that follows the value, like a ring's sweep.
 *
 * The value reads as a percentage of `min`…`max` by default, for screen readers
 * and MeterValue, in `locale` or the LocaleProvider's: the same in the server's markup and the
 * browser's. Without either, English on the server and the page's language once interactive.
 *
 * `tone` colours the fill; its look is the app's CSS, by `data-tone`. Without children it
 * draws its track and fill, named by `aria-label`; with a MeterLabel or a MeterValue, give the
 * MeterTrack too.
 *
 * ```tsx
 * <Meter value={12} max={20} format={{ style: 'unit', unit: 'gigabyte' }}>
 *   <MeterLabel>Storage</MeterLabel>
 *   <MeterValue />
 *   <MeterTrack>
 *     <MeterIndicator />
 *   </MeterTrack>
 * </Meter>
 * ```
 */
export function Meter({
  value: given,
  min: givenMin,
  max: givenMax,
  format,
  locale: givenLocale,
  getValueLabel,
  render,
  style,
  children,
  ...props
}: MeterProps) {
  const labelId = `${useId()}-label`;
  const locale = useLocale(givenLocale);
  const min = finite(givenMin, 0);
  const max = Math.max(min, finite(givenMax, 100));
  const value = finite(given, min);
  const shown = Math.min(max, Math.max(min, value));

  let percent = value >= max ? 100 : 0;

  if (max > min) {
    percent = ((shown - min) / (max - min)) * 100;
  }

  const text = formatGauge(value, percent, locale, format);
  const meter: MeterContextValue = { labelId, state: { value, percent }, text };
  const named = props['aria-label'] !== undefined || props['aria-labelledby'] !== undefined;

  const element = renderElement(
    'div',
    {
      role: 'meter',
      'aria-valuemin': min,
      'aria-valuemax': max,
      'aria-valuenow': shown,
      'aria-valuetext': getValueLabel
        ? getValueLabel(value, { formatted: text, percent, min, max })
        : text || undefined,
      'aria-labelledby': named ? undefined : labelId,
      'data-slot': 'meter',
      ...withLook('meter', props),
      style: (state: MeterState) => ({
        '--meter-value': `${roundPercent(percent)}%`,
        ...(typeof style === 'function' ? style(state) : style),
      }),
      children: children ?? (
        <MeterTrack>
          <MeterIndicator />
        </MeterTrack>
      ),
    },
    render,
    meter.state,
  );

  return <MeterContext value={meter}>{element}</MeterContext>;
}

export function MeterLabel({ render, ...props }: Loose<PartProps<'span', MeterState>>) {
  const { labelId, state } = useMeter('MeterLabel');

  return renderElement(
    'span',
    { id: labelId, 'data-slot': 'meter-label', ...props },
    render,
    state,
  );
}

/**
 * The formatted value ("40%"), or children of its state. Hidden from screen readers, who hear the
 * meter's own `aria-valuetext`.
 */
export function MeterValue({
  render,
  children,
  ...props
}: Loose<PartProps<'span', MeterValueState>>) {
  const { state, text } = useMeter('MeterValue');

  return renderElement(
    'span',
    { 'aria-hidden': 'true', 'data-slot': 'meter-value', ...props, children: children ?? text },
    render,
    { ...state, text },
  );
}

export function MeterTrack({ render, ...props }: Loose<PartProps<'div', MeterState>>) {
  const { state } = useMeter('MeterTrack');

  return renderElement('div', { 'data-slot': 'meter-track', ...props }, render, state);
}

/** The fill, as wide as the value from the track's start. */
export function MeterIndicator({ render, style, ...props }: Loose<PartProps<'div', MeterState>>) {
  const { state } = useMeter('MeterIndicator');

  return renderElement(
    'div',
    {
      'data-slot': 'meter-indicator',
      ...props,
      style: (current: MeterState) => ({
        insetInlineStart: 0,
        width: `${roundPercent(state.percent)}%`,
        ...(typeof style === 'function' ? style(current) : style),
      }),
    },
    render,
    state,
  );
}
