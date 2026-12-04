'use client';

import * as Sdk from '@ui-sdk/react/color-picker';
import { PipetteIcon } from 'lucide-react';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { mergeClass } from '#/utils/cn.js';

import { colorPickerStyles } from './color-picker.styles.js';

const styles = colorPickerStyles();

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
 * `data-slot` are `color-picker`, `color-picker-area`, `color-picker-slider`…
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
export function ColorPicker({ className, ...props }: ColorPickerProps) {
  return <Sdk.ColorPicker {...defined(props)} className={mergeClass(styles.root(), className)} />;
}

type SdkAreaProps = ComponentProps<typeof Sdk.ColorPickerArea>;

/**
 * Two channels at once: saturation across and brightness up, unless `x` and `y` say others.
 * Where no gradient draws them (`srgb`, `oklch`) it takes a ColorPickerAreaCanvas.
 */
export function ColorPickerArea({ className, ...props }: Loose<SdkAreaProps>) {
  return (
    <Sdk.ColorPickerArea {...defined(props)} className={mergeClass(styles.area(), className)} />
  );
}

type SdkAreaCanvasProps = ComponentProps<typeof Sdk.ColorPickerAreaCanvas>;

/** Paints the area pixel by pixel; before the thumb. */
export function ColorPickerAreaCanvas({ className, ...props }: Loose<SdkAreaCanvasProps>) {
  return (
    <Sdk.ColorPickerAreaCanvas
      {...defined(props)}
      className={mergeClass(styles.areaCanvas(), className)}
    />
  );
}

type SdkAreaThumbProps = ComponentProps<typeof Sdk.ColorPickerAreaThumb>;

export function ColorPickerAreaThumb({ className, ...props }: Loose<SdkAreaThumbProps>) {
  return (
    <Sdk.ColorPickerAreaThumb
      {...defined(props)}
      className={mergeClass(styles.areaThumb(), className)}
    />
  );
}

type SdkSliderProps = ComponentProps<typeof Sdk.ColorPickerSlider>;

/** One `channel` (`hue`, `alpha`…). */
export function ColorPickerSlider({ className, ...props }: Loose<SdkSliderProps>) {
  return (
    <Sdk.ColorPickerSlider {...defined(props)} className={mergeClass(styles.slider(), className)} />
  );
}

type SdkSliderThumbProps = ComponentProps<typeof Sdk.ColorPickerSliderThumb>;

export function ColorPickerSliderThumb({ className, ...props }: Loose<SdkSliderThumbProps>) {
  return (
    <Sdk.ColorPickerSliderThumb
      {...defined(props)}
      className={mergeClass(styles.sliderThumb(), className)}
    />
  );
}

type SdkSwatchProps = ComponentProps<typeof Sdk.ColorPickerSwatch>;

/** The colour itself, named for a screen reader ("vivid blue"). */
export function ColorPickerSwatch({ className, ...props }: Loose<SdkSwatchProps>) {
  return (
    <Sdk.ColorPickerSwatch {...defined(props)} className={mergeClass(styles.swatch(), className)} />
  );
}

type SdkInputProps = ComponentProps<typeof Sdk.ColorPickerInput>;

/**
 * Any CSS colour, typed: read on Enter or on leaving it; what isn't one goes back to the value.
 * "Color value" unless named.
 */
export function ColorPickerInput({
  className,
  'aria-label': label = 'Color value',
  ...props
}: Loose<SdkInputProps>) {
  return (
    <Sdk.ColorPickerInput
      {...defined(props)}
      aria-label={label}
      className={mergeClass(styles.input(), className)}
    />
  );
}

type SdkChannelInputProps = ComponentProps<typeof Sdk.ColorPickerChannelInput>;

/** One `channel` as a number, in the units people read it in: 0 to 255 for red. */
export function ColorPickerChannelInput({ className, ...props }: Loose<SdkChannelInputProps>) {
  return (
    <Sdk.ColorPickerChannelInput
      {...defined(props)}
      className={mergeClass(styles.channelInput(), className)}
    />
  );
}

type SdkEyeDropperProps = ComponentProps<typeof Sdk.ColorPickerEyeDropper>;

/** Picks a colour from the screen; not shown where the browser can't. "Pick from screen" unless named. */
export function ColorPickerEyeDropper({
  className,
  children,
  'aria-label': label = 'Pick from screen',
  ...props
}: Loose<SdkEyeDropperProps>) {
  return (
    <Sdk.ColorPickerEyeDropper
      {...defined(props)}
      aria-label={label}
      className={mergeClass(styles.eyeDropper(), className)}
    >
      {children ?? <PipetteIcon aria-hidden />}
    </Sdk.ColorPickerEyeDropper>
  );
}

type SdkSwatchesProps = ComponentProps<typeof Sdk.ColorPickerSwatches>;

/** The presets: one tab stop, the arrow keys between them. "Presets" unless named. */
export function ColorPickerSwatches({
  className,
  'aria-label': label = 'Presets',
  ...props
}: Loose<SdkSwatchesProps>) {
  return (
    <Sdk.ColorPickerSwatches
      {...defined(props)}
      aria-label={label}
      className={mergeClass(styles.swatches(), className)}
    />
  );
}

type SdkSwatchItemProps = ComponentProps<typeof Sdk.ColorPickerSwatchItem>;

/** A preset, `value` any CSS colour; selected while it is the picker's, however either is written. */
export function ColorPickerSwatchItem({ className, ...props }: Loose<SdkSwatchItemProps>) {
  return (
    <Sdk.ColorPickerSwatchItem
      {...defined(props)}
      className={mergeClass(styles.swatchItem(), className)}
    />
  );
}
