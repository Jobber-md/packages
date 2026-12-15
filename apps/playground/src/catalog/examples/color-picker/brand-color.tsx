'use client';

import { useState } from 'react';

import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerAreaThumb,
  ColorPickerEyeDropper,
  ColorPickerInput,
  ColorPickerSlider,
  ColorPickerSliderThumb,
  ColorPickerSwatch,
  ColorPickerSwatches,
  ColorPickerSwatchItem,
} from '@jobber-space/components/color-picker';
import { Field, FieldDescription, FieldLabel } from '@jobber-space/components/field';

const presets = ['#e03131', '#f08c00', '#2f9e44', '#1c7ed6', '#6741d9', '#c2255c'];

export default function BrandColor() {
  const [saved, setSaved] = useState('#1c7ed6');

  return (
    <Field className="w-72">
      <FieldLabel>Brand color</FieldLabel>
      {/* Saved once a drag ends, not on each of its steps. */}
      <ColorPicker defaultValue={saved} onValueCommit={setSaved}>
        <ColorPickerArea>
          <ColorPickerAreaThumb />
        </ColorPickerArea>
        <ColorPickerSlider channel="hue">
          <ColorPickerSliderThumb />
        </ColorPickerSlider>
        <div className="flex items-center gap-2">
          <ColorPickerSwatch />
          <ColorPickerInput />
          <ColorPickerEyeDropper />
        </div>
        <ColorPickerSwatches>
          {presets.map((preset) => (
            <ColorPickerSwatchItem key={preset} value={preset} />
          ))}
        </ColorPickerSwatches>
      </ColorPicker>
      <FieldDescription>Saved: {saved}</FieldDescription>
    </Field>
  );
}
