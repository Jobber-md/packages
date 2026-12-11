'use client';

import * as Headless from '@ui-sdk/react/color-picker';
import { PipetteIcon } from 'lucide-react';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
export { createColorPickerController } from '@ui-sdk/react/color-picker';
export type { ColorPickerController, ColorPickerSpace } from '@ui-sdk/react/color-picker';

type HeadlessColorPickerProps = ComponentProps<typeof Headless.ColorPicker>;

export type ColorPickerProps = Loose<HeadlessColorPickerProps>;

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
  return <Headless.ColorPicker {...defined(props)} />;
}

type HeadlessAreaProps = ComponentProps<typeof Headless.ColorPickerArea>;

/**
 * Two channels at once: saturation across and brightness up, unless `x` and `y` say others.
 * Where no gradient draws them (`srgb`, `oklch`) it takes a ColorPickerAreaCanvas.
 */
export function ColorPickerArea(props: Loose<HeadlessAreaProps>) {
  return <Headless.ColorPickerArea {...defined(props)} />;
}

type HeadlessAreaCanvasProps = ComponentProps<typeof Headless.ColorPickerAreaCanvas>;

/** Paints the area pixel by pixel; before the thumb. */
export function ColorPickerAreaCanvas(props: Loose<HeadlessAreaCanvasProps>) {
  return <Headless.ColorPickerAreaCanvas {...defined(props)} />;
}

type HeadlessAreaThumbProps = ComponentProps<typeof Headless.ColorPickerAreaThumb>;

export function ColorPickerAreaThumb(props: Loose<HeadlessAreaThumbProps>) {
  return <Headless.ColorPickerAreaThumb {...defined(props)} />;
}

type HeadlessSliderProps = ComponentProps<typeof Headless.ColorPickerSlider>;

/** One `channel` (`hue`, `alpha`…). */
export function ColorPickerSlider(props: Loose<HeadlessSliderProps>) {
  return <Headless.ColorPickerSlider {...defined(props)} />;
}

type HeadlessSliderThumbProps = ComponentProps<typeof Headless.ColorPickerSliderThumb>;

export function ColorPickerSliderThumb(props: Loose<HeadlessSliderThumbProps>) {
  return <Headless.ColorPickerSliderThumb {...defined(props)} />;
}

type HeadlessSwatchProps = ComponentProps<typeof Headless.ColorPickerSwatch>;

/** The colour itself, named for a screen reader ("vivid blue"). */
export function ColorPickerSwatch(props: Loose<HeadlessSwatchProps>) {
  return <Headless.ColorPickerSwatch {...defined(props)} />;
}

type HeadlessInputProps = ComponentProps<typeof Headless.ColorPickerInput>;

/**
 * Any CSS colour, typed: read on Enter or on leaving it; what isn't one goes back to the value.
 * "Color value" unless named.
 */
export function ColorPickerInput({
  'aria-label': label = 'Color value',
  ...props
}: Loose<HeadlessInputProps>) {
  return <Headless.ColorPickerInput {...defined(props)} aria-label={label} />;
}

type HeadlessChannelInputProps = ComponentProps<typeof Headless.ColorPickerChannelInput>;

/** One `channel` as a number, in the units people read it in: 0 to 255 for red. */
export function ColorPickerChannelInput(props: Loose<HeadlessChannelInputProps>) {
  return <Headless.ColorPickerChannelInput {...defined(props)} />;
}

type HeadlessEyeDropperProps = ComponentProps<typeof Headless.ColorPickerEyeDropper>;

/** Picks a colour from the screen; not shown where the browser can't. "Pick from screen" unless named. */
export function ColorPickerEyeDropper({
  children,
  'aria-label': label = 'Pick from screen',
  ...props
}: Loose<HeadlessEyeDropperProps>) {
  return (
    <Headless.ColorPickerEyeDropper
      {...defined(props)}
      aria-label={label}
      // An outline icon button's look, which button.css reads.
      data-variant="outline"
      data-tone="neutral"
    >
      {children ?? <PipetteIcon aria-hidden />}
    </Headless.ColorPickerEyeDropper>
  );
}

type HeadlessSwatchesProps = ComponentProps<typeof Headless.ColorPickerSwatches>;

/** The presets: one tab stop, the arrow keys between them. "Presets" unless named. */
export function ColorPickerSwatches({
  'aria-label': label = 'Presets',
  ...props
}: Loose<HeadlessSwatchesProps>) {
  return <Headless.ColorPickerSwatches {...defined(props)} aria-label={label} />;
}

type HeadlessSwatchItemProps = ComponentProps<typeof Headless.ColorPickerSwatchItem>;

/** A preset, `value` any CSS colour; selected while it is the picker's, however either is written. */
export function ColorPickerSwatchItem(props: Loose<HeadlessSwatchItemProps>) {
  return <Headless.ColorPickerSwatchItem {...defined(props)} />;
}
