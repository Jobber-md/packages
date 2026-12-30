'use client';

import { renderElement } from '@ui-sdk/react/primitive';
import type { PartProps } from '@ui-sdk/react/primitive';
import { createContext, use, useId } from 'react';
import type { CSSProperties } from 'react';

import { useLocale } from '#/locale/locale.js';
import type { Given, Loose } from '#/sdk/loose.js';
import type { SlotVariant } from '#/variants/variant-of.js';

export type ProgressStatus = 'indeterminate' | 'progressing' | 'complete';

export type ProgressState = {
  /** The value, or null while indeterminate. */
  value: number | null;
  /** Where the value sits between `min` and `max`, from 0 to 100, or null while indeterminate. */
  percent: number | null;
  status: ProgressStatus;
};

export type ProgressValueState = ProgressState & {
  /** The formatted value ("40%"); empty while indeterminate. */
  text: string;
};

type ProgressFormat = Intl.NumberFormatOptions | ((value: number) => string);

type ValueLabelDetails = { formatted: string; percent: number | null; min: number; max: number };

export type ProgressProps = Loose<PartProps<'div', ProgressState>> & {
  /** How far the work has come, between `min` and `max`; null (the default) while unknown. */
  value?: number | null | undefined;
  /** The lowest value: 0 by default. */
  min?: number | undefined;
  /** The highest value: 100 by default. */
  max?: number | undefined;
  /**
   * How the value reads, for screen readers and ProgressValue: `Intl.NumberFormat` options, or a
   * function of the value. A percent style (the default) shows where the value sits between `min`
   * and `max`; any other shows the value itself (`{ style: 'unit', unit: 'gigabyte' }`).
   */
  format?: ProgressFormat | undefined;
  /** The locale the value is formatted in, over the LocaleProvider's. */
  locale?: string | undefined;
  /** What a screen reader hears for the value when the formatted one says too little: "3 of 12 files". */
  getValueLabel?: ((value: number | null, details: ValueLabelDetails) => string) | undefined;
  /** The fill's colour: primary by default. */
  tone?: Given<SlotVariant<'progress', 'tone'>>;
};

type ProgressContextValue = {
  labelId: string;
  state: ProgressState;
  text: string;
  attributes: Record<string, string | undefined>;
};

const ProgressContext = createContext<ProgressContextValue | null>(null);

function useProgress(part: string): ProgressContextValue {
  const progress = use(ProgressContext);

  if (!progress) {
    throw new Error(`${part} goes inside a Progress.`);
  }

  return progress;
}

function finite(value: number | undefined, fallback: number) {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function format(value: number, percent: number, locale: string, given: ProgressFormat | undefined) {
  if (typeof given === 'function') {
    return given(value);
  }

  if (given && given.style !== 'percent') {
    return new Intl.NumberFormat(locale, given).format(value);
  }

  return new Intl.NumberFormat(locale, given ?? { style: 'percent' }).format(percent / 100);
}

/**
 * Work under way, as a bar under its label and value, with the `progressbar` role, its range and
 * the formatted value. No ui-sdk part: the state is the props', so the parts read it from the
 * root as they render, and the fill's width is the root's `--progress-value`.
 *
 * The value reads as a percentage ("66%") by default, for screen readers and ProgressValue, in
 * `locale` or the LocaleProvider's: the same in the server's markup and the browser's. Without
 * either, English on the server and the page's language once interactive, so a ProgressValue
 * on screen would change after hydration ("66 %" in French).
 *
 * `tone` colours the fill, as a Badge's tone does (primary by default); its look is the app's CSS,
 * by `data-tone`. Without children it draws its track and fill, named by
 * `aria-label`; with a ProgressLabel or a ProgressValue, give the ProgressTrack too.
 *
 * ```tsx
 * <Progress value={66}>
 *   <ProgressLabel>Uploading answers</ProgressLabel>
 *   <ProgressValue />
 *   <ProgressTrack>
 *     <ProgressIndicator />
 *   </ProgressTrack>
 * </Progress>
 * ```
 */
export function Progress({
  value: given = null,
  min: givenMin,
  max: givenMax,
  format: givenFormat,
  locale: givenLocale,
  getValueLabel,
  tone,
  render,
  style,
  children,
  ...props
}: ProgressProps) {
  const labelId = `${useId()}-label`;
  const locale = useLocale(givenLocale);
  const min = finite(givenMin, 0);
  const max = Math.max(min, finite(givenMax, 100));
  const value = given === null ? null : Math.min(max, Math.max(min, finite(given, 0)));

  let percent: number | null = null;

  if (value !== null) {
    percent = max === min ? 100 : ((value - min) / (max - min)) * 100;
  }

  let status: ProgressStatus = 'indeterminate';

  if (value !== null) {
    status = value >= max ? 'complete' : 'progressing';
  }

  const text =
    value === null || percent === null ? '' : format(value, percent, locale, givenFormat);

  const valueText = getValueLabel
    ? getValueLabel(value, { formatted: text, percent, min, max })
    : text || undefined;

  const progress: ProgressContextValue = {
    labelId,
    state: { value, percent, status },
    text,
    attributes: {
      'data-indeterminate': status === 'indeterminate' ? '' : undefined,
      'data-progressing': status === 'progressing' ? '' : undefined,
      'data-complete': status === 'complete' ? '' : undefined,
    },
  };

  const named = props['aria-label'] !== undefined || props['aria-labelledby'] !== undefined;
  const rounded = percent === null ? null : Math.round(percent * 1e4) / 1e4;

  const own = {
    role: 'progressbar',
    'aria-valuemin': min,
    'aria-valuemax': max,
    'aria-valuenow': value ?? undefined,
    'aria-valuetext': valueText,
    'aria-labelledby': named ? undefined : labelId,
    'data-slot': 'progress',
    'data-tone': tone,
    ...progress.attributes,
  };

  // For the fill and anything else that follows the value, like a gradient stop.
  const variable = rounded === null ? undefined : { '--progress-value': `${rounded}%` };

  const element = renderElement(
    'div',
    {
      ...own,
      ...props,
      style: (state: ProgressState) => ({
        ...variable,
        ...(typeof style === 'function' ? style(state) : style),
      }),
      children: children ?? (
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      ),
    },
    render,
    progress.state,
  );

  return <ProgressContext value={progress}>{element}</ProgressContext>;
}

export function ProgressLabel({ render, ...props }: Loose<PartProps<'span', ProgressState>>) {
  const { labelId, state, attributes } = useProgress('ProgressLabel');

  return renderElement(
    'span',
    { id: labelId, 'data-slot': 'progress-label', ...attributes, ...props },
    render,
    state,
  );
}

/**
 * The formatted value ("66%"), or children of its state. Hidden from screen readers, who hear
 * the bar's own `aria-valuetext`.
 */
export function ProgressValue({
  render,
  children,
  ...props
}: Loose<PartProps<'span', ProgressValueState>>) {
  const { state, text, attributes } = useProgress('ProgressValue');

  return renderElement(
    'span',
    {
      'aria-hidden': 'true',
      'data-slot': 'progress-value',
      ...attributes,
      ...props,
      children: children ?? text,
    },
    render,
    { ...state, text },
  );
}

export function ProgressTrack({ render, ...props }: Loose<PartProps<'div', ProgressState>>) {
  const { state, attributes } = useProgress('ProgressTrack');

  return renderElement(
    'div',
    { 'data-slot': 'progress-track', ...attributes, ...props },
    render,
    state,
  );
}

/** The fill, as wide as the value from the track's start; while indeterminate it has no width. */
export function ProgressIndicator({
  render,
  style,
  ...props
}: Loose<PartProps<'div', ProgressState>>) {
  const { state, attributes } = useProgress('ProgressIndicator');

  const width: CSSProperties | undefined =
    state.percent === null ? undefined : { insetInlineStart: 0, width: 'var(--progress-value)' };

  return renderElement(
    'div',
    {
      'data-slot': 'progress-indicator',
      ...attributes,
      ...props,
      style: (current: ProgressState) => ({
        ...width,
        ...(typeof style === 'function' ? style(current) : style),
      }),
    },
    render,
    state,
  );
}
