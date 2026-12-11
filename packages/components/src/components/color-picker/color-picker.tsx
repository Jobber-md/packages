'use client';

import * as Sdk from '@ui-sdk/react/color-picker';
import { PipetteIcon } from 'lucide-react';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
export { createColorPickerController } from '@ui-sdk/react/color-picker';
export type { ColorPickerController, ColorPickerSpace } from '@ui-sdk/react/color-picker';

type SdkColorPickerProps = ComponentProps<typeof Sdk.ColorPicker>;

export type ColorPickerProps = Loose<SdkColorPickerProps>;

/**
 * On ui-sdk: a group whose parts edit one colour, every part optional. The value is a CSS
 * colour, written as `space` has it (hex in `hsv`, the default) or as `format` asks;
 * `onValueChange` runs on every step of a drag, `onValueCommit` once it ends, to save by.
 * Named by a FieldLabel in a Field around it, or by `aria-label`. The thumbs, inputs and
 * presets are named in English; `aria-label` on each gives another name. Its parts'
 * `data-slot` are `color-picker`, `color-picker-area`, `color-picker-slider`…, and their
 * look is CSS (color-picker.css), so a `className` of the app's sits above it.
 *
 * ```tsx
 * <Field>
 *   <FieldLabel>Brand color</FieldLabel>
 *   <ColorPicker defaultValue="#0ea5e9" onValueCommit={save}>
 *     <ColorPickerArea>
 *       <ColorPickerAreaThumb />
 *     </ColorPickerArea>
 *     <ColorPickerSlider channel="hue">
 *       <ColorPickerSliderThumb />
 *     </ColorPickerSlider>
 *     <ColorPickerInput />
 *   </ColorPicker>
 * </Field>
 * ```
 *
 * In a popup, a `Popover` goes inside the picker, with a ColorPickerSwatch in its trigger.
 */
export function ColorPicker(props: ColorPickerProps) {
  return <Sdk.ColorPicker {...defined(props)} />;
}

type SdkAreaProps = ComponentProps<typeof Sdk.ColorPickerArea>;

/**
 * Two channels at once: saturation across and brightness up, unless `x` and `y` say others.
 * Where no gradient draws them (`srgb`, `oklch`) it takes a ColorPickerAreaCanvas.
 */
export function ColorPickerArea(props: Loose<SdkAreaProps>) {
  return <Sdk.ColorPickerArea {...defined(props)} />;
}

type SdkAreaCanvasProps = ComponentProps<typeof Sdk.ColorPickerAreaCanvas>;

/** Paints the area pixel by pixel; before the thumb. */
export function ColorPickerAreaCanvas(props: Loose<SdkAreaCanvasProps>) {
  return <Sdk.ColorPickerAreaCanvas {...defined(props)} />;
}

type SdkAreaThumbProps = ComponentProps<typeof Sdk.ColorPickerAreaThumb>;

export function ColorPickerAreaThumb(props: Loose<SdkAreaThumbProps>) {
  return <Sdk.ColorPickerAreaThumb {...defined(props)} />;
}

type SdkSliderProps = ComponentProps<typeof Sdk.ColorPickerSlider>;

/** One `channel` (`hue`, `alpha`…). */
export function ColorPickerSlider(props: Loose<SdkSliderProps>) {
  return <Sdk.ColorPickerSlider {...defined(props)} />;
}

type SdkSliderThumbProps = ComponentProps<typeof Sdk.ColorPickerSliderThumb>;

export function ColorPickerSliderThumb(props: Loose<SdkSliderThumbProps>) {
  return <Sdk.ColorPickerSliderThumb {...defined(props)} />;
}

type SdkSwatchProps = ComponentProps<typeof Sdk.ColorPickerSwatch>;

/** The colour itself, named for a screen reader ("vivid blue"). */
export function ColorPickerSwatch(props: Loose<SdkSwatchProps>) {
  return <Sdk.ColorPickerSwatch {...defined(props)} />;
}

type SdkInputProps = ComponentProps<typeof Sdk.ColorPickerInput>;

/**
 * Any CSS colour, typed: read on Enter or on leaving it; what isn't one goes back to the value.
 * "Color value" unless named.
 */
export function ColorPickerInput({
  'aria-label': label = 'Color value',
  ...props
}: Loose<SdkInputProps>) {
  return <Sdk.ColorPickerInput {...defined(props)} aria-label={label} />;
}

type SdkChannelInputProps = ComponentProps<typeof Sdk.ColorPickerChannelInput>;

/** One `channel` as a number, in the units people read it in: 0 to 255 for red. */
export function ColorPickerChannelInput(props: Loose<SdkChannelInputProps>) {
  return <Sdk.ColorPickerChannelInput {...defined(props)} />;
}

type SdkEyeDropperProps = ComponentProps<typeof Sdk.ColorPickerEyeDropper>;

/** Picks a colour from the screen; not shown where the browser can't. "Pick from screen" unless named. */
export function ColorPickerEyeDropper({
  children,
  'aria-label': label = 'Pick from screen',
  ...props
}: Loose<SdkEyeDropperProps>) {
  return (
    <Sdk.ColorPickerEyeDropper
      {...defined(props)}
      aria-label={label}
      // An outline icon button's look, which color-picker.css reads (`button-look`).
      data-variant="outline"
      data-tone="neutral"
    >
      {children ?? <PipetteIcon aria-hidden />}
    </Sdk.ColorPickerEyeDropper>
  );
}

type SdkSwatchesProps = ComponentProps<typeof Sdk.ColorPickerSwatches>;

/** The presets: one tab stop, the arrow keys between them. "Presets" unless named. */
export function ColorPickerSwatches({
  'aria-label': label = 'Presets',
  ...props
}: Loose<SdkSwatchesProps>) {
  return <Sdk.ColorPickerSwatches {...defined(props)} aria-label={label} />;
}

type SdkSwatchItemProps = ComponentProps<typeof Sdk.ColorPickerSwatchItem>;

/** A preset, `value` any CSS colour; selected while it is the picker's, however either is written. */
export function ColorPickerSwatchItem(props: Loose<SdkSwatchItemProps>) {
  return <Sdk.ColorPickerSwatchItem {...defined(props)} />;
}
