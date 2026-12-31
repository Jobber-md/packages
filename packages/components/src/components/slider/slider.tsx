'use client';

import type { PartProps } from '@ui-sdk/react/primitive';
import * as Headless from '@ui-sdk/react/slider';
import type { SliderOptions, SliderState } from '@ui-sdk/react/slider';
import type { ComponentProps } from 'react';

import { repeat } from '@jobber-space/utils/arrays';

import { useLocale } from '#/locale/locale.js';
import { withLook } from '#/sdk/look.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import type { Look } from '#/variants/variant-of.js';

export { createSliderController } from '@ui-sdk/react/slider';
export type { SliderController } from '@ui-sdk/react/slider';

type HeadlessSliderProps<Value extends number | number[]> = SliderOptions<Value> &
  Omit<PartProps<'div', SliderState>, 'defaultValue' | 'onChange' | 'onSelect'>;

export type SliderProps<Value extends number | number[] = number | number[]> = Loose<
  HeadlessSliderProps<Value>
> &
  Look<'slider'> & {
    /**
     * Without children, the names of the thumbs it draws, one per value: a range's are
     * "Minimum" and "Maximum" by default; a single thumb is named by the Field's label.
     */
    thumbLabels?: readonly string[] | undefined;
  };

/**
 * `Value` is a number for one thumb, an array for a range.
 *
 * On ui-sdk. A single thumb is named by a FieldLabel in a Field around the slider (it can
 * stand inside the slider, beside a SliderValue), or by `aria-label` on the thumb; each
 * thumb of a range gets its own. Each thumb holds the native range input that takes focus.
 * Values format in `locale`, else the LocaleProvider's; without either, the page's `lang` once the
 * page is interactive and English on the server.
 * Its parts' `data-slot` are `slider`, `slider-control`, `slider-thumb`…; their look is the app's CSS.
 *
 * Without children it draws the track, its fill and a thumb per value (two for a range, named
 * by `thumbLabels`); children replace them, for a SliderValue or a FieldLabel inside:
 *
 * ```tsx
 * <Field>
 *   <FieldLabel>Price</FieldLabel>
 *   <Slider defaultValue={[20, 80]} thumbLabels={['Minimum price', 'Maximum price']} />
 * </Field>
 *
 * <Field>
 *   <Slider defaultValue={50}>
 *     <FieldLabel>Volume</FieldLabel>
 *     <SliderControl>
 *       <SliderTrack>
 *         <SliderIndicator />
 *         <SliderThumb />
 *       </SliderTrack>
 *     </SliderControl>
 *   </Slider>
 * </Field>
 * ```
 */
export function Slider<Value extends number | number[] = number | number[]>({
  thumbLabels,
  locale,
  children,
  ...props
}: SliderProps<Value>) {
  const given = props.value ?? props.defaultValue;
  const count = Array.isArray(given) ? given.length : 1;

  return (
    <Headless.Slider<Value> {...defined(withLook('slider', props))} locale={useLocale(locale)}>
      {children ?? (
        <SliderControl>
          <SliderTrack>
            <SliderIndicator />
            {repeat(count, (index) => (
              <SliderThumb
                key={index}
                {...(count > 1
                  ? { index, 'aria-label': thumbLabel(thumbLabels, index, count) }
                  : {})}
              />
            ))}
          </SliderTrack>
        </SliderControl>
      )}
    </Headless.Slider>
  );
}

/** A range's thumb's name: the one given, else "Minimum" and "Maximum", else "Value 3". */
function thumbLabel(labels: readonly string[] | undefined, index: number, count: number) {
  const given = labels?.[index];

  if (given !== undefined) {
    return given;
  }

  if (count === 2) {
    return index === 0 ? 'Minimum' : 'Maximum';
  }

  return `Value ${index + 1}`;
}

type HeadlessValueProps = ComponentProps<typeof Headless.SliderValue>;

export function SliderValue(props: Loose<HeadlessValueProps>) {
  return <Headless.SliderValue {...defined(props)} />;
}

type HeadlessControlProps = ComponentProps<typeof Headless.SliderControl>;

export function SliderControl(props: Loose<HeadlessControlProps>) {
  return <Headless.SliderControl {...defined(props)} />;
}

type HeadlessTrackProps = ComponentProps<typeof Headless.SliderTrack>;

export function SliderTrack(props: Loose<HeadlessTrackProps>) {
  return <Headless.SliderTrack {...defined(props)} />;
}

type HeadlessIndicatorProps = ComponentProps<typeof Headless.SliderIndicator>;

export function SliderIndicator(props: Loose<HeadlessIndicatorProps>) {
  return <Headless.SliderIndicator {...defined(props)} />;
}

type HeadlessThumbProps = ComponentProps<typeof Headless.SliderThumb>;

/** Its `aria-label`, `aria-labelledby` and `aria-describedby` go to the range input inside. */
export function SliderThumb(props: Loose<HeadlessThumbProps>) {
  return <Headless.SliderThumb {...defined(props)} />;
}
