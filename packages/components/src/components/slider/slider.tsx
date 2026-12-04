'use client';

import type { PartProps } from '@ui-sdk/react/primitive';
import * as Sdk from '@ui-sdk/react/slider';
import type { SliderOptions, SliderState } from '@ui-sdk/react/slider';
import type { ComponentProps } from 'react';

import { useLocale } from '#/components/locale/locale.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { mergeClass } from '#/utils/cn.js';

import { sliderStyles } from './slider.styles.js';

const styles = sliderStyles();

export { createSliderController } from '@ui-sdk/react/slider';
export type { SliderController } from '@ui-sdk/react/slider';

type SdkSliderProps<Value extends number | number[]> = SliderOptions<Value> &
  Omit<PartProps<'div', SliderState>, 'defaultValue' | 'onChange' | 'onSelect'>;

export type SliderProps<Value extends number | number[] = number | number[]> = Loose<
  SdkSliderProps<Value>
>;

/**
 * `Value` is a number for one thumb, an array for a range.
 *
 * On ui-sdk. A single thumb is named by a FieldLabel in a Field around the slider (it can
 * stand inside the slider, beside a SliderValue), or by `aria-label` on the thumb; each
 * thumb of a range gets its own. Each thumb holds the native range input that takes focus.
 * Values format in `locale`, else the LocaleProvider's; without either, the page's `lang` once the
 * page is interactive and English on the server.
 * Its parts' `data-slot` are `slider`, `slider-control`, `slider-thumb`…
 *
 * ```tsx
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
  className,
  locale,
  ...props
}: SliderProps<Value>) {
  return (
    <Sdk.Slider<Value>
      {...defined(props)}
      locale={useLocale(locale)}
      className={mergeClass(styles.root(), className)}
    />
  );
}

type SdkValueProps = ComponentProps<typeof Sdk.SliderValue>;

export function SliderValue({ className, ...props }: Loose<SdkValueProps>) {
  return <Sdk.SliderValue {...defined(props)} className={mergeClass(styles.value(), className)} />;
}

type SdkControlProps = ComponentProps<typeof Sdk.SliderControl>;

export function SliderControl({ className, ...props }: Loose<SdkControlProps>) {
  return (
    <Sdk.SliderControl {...defined(props)} className={mergeClass(styles.control(), className)} />
  );
}

type SdkTrackProps = ComponentProps<typeof Sdk.SliderTrack>;

export function SliderTrack({ className, ...props }: Loose<SdkTrackProps>) {
  return <Sdk.SliderTrack {...defined(props)} className={mergeClass(styles.track(), className)} />;
}

type SdkIndicatorProps = ComponentProps<typeof Sdk.SliderIndicator>;

export function SliderIndicator({ className, ...props }: Loose<SdkIndicatorProps>) {
  return (
    <Sdk.SliderIndicator
      {...defined(props)}
      className={mergeClass(styles.indicator(), className)}
    />
  );
}

type SdkThumbProps = ComponentProps<typeof Sdk.SliderThumb>;

/** Its `aria-label`, `aria-labelledby` and `aria-describedby` go to the range input inside. */
export function SliderThumb({ className, ...props }: Loose<SdkThumbProps>) {
  return <Sdk.SliderThumb {...defined(props)} className={mergeClass(styles.thumb(), className)} />;
}
