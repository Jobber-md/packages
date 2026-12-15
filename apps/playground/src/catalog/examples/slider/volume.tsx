'use client';

import { Field, FieldLabel } from '@jobber-space/components/field';
import {
  Slider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
  SliderValue,
} from '@jobber-space/components/slider';

export default function Volume() {
  return (
    <Field className="w-72">
      {/* The label and the value stand inside the slider, on one line above its track. */}
      <Slider defaultValue={60} step={5}>
        <FieldLabel>Ringtone volume</FieldLabel>
        <SliderValue />
        <SliderControl>
          <SliderTrack>
            <SliderIndicator />
            <SliderThumb />
          </SliderTrack>
        </SliderControl>
      </Slider>
    </Field>
  );
}
