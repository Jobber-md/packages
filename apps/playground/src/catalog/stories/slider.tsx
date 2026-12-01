import { Field, FieldLabel, FieldTitle } from '@jobber-space/components/field';
import {
  Slider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
  SliderValue,
} from '@jobber-space/components/slider';

import { attributes, boolean, options } from '../controls';
import { defineStory } from '../story';

const controls = {
  range: boolean(),
  step: options(['1', '5', '10']),
  disabled: boolean(),
};

export const sliderStory = defineStory({
  slug: 'slider',
  name: 'Slider',
  category: 'inputs',
  about: 'A number dragged along a track, or a range between two thumbs',
  module: '@jobber-space/components/slider',
  imports: 'Slider, SliderControl, SliderIndicator, SliderThumb, SliderTrack, SliderValue',
  controls,
  matrix: ['range'],
  render: ({ range, step, disabled }) => (
    <Field className="w-72">
      {/* Keyed by the thumbs: defaultValue is read once. */}
      <Slider
        key={String(range)}
        defaultValue={range ? [40, 80] : 70}
        step={Number(step)}
        disabled={disabled}
      >
        {range ? <FieldTitle>Score range</FieldTitle> : <FieldLabel>Pass threshold</FieldLabel>}
        <SliderValue />
        <SliderControl>
          <SliderTrack>
            <SliderIndicator />
            {range ? (
              <>
                <SliderThumb aria-label="Lowest score" />
                <SliderThumb aria-label="Highest score" />
              </>
            ) : (
              <SliderThumb />
            )}
          </SliderTrack>
        </SliderControl>
      </Slider>
    </Field>
  ),
  code: (values) =>
    `<Field>\n  <Slider defaultValue={${values.range ? '[40, 80]' : '70'}}${values.step === '1' ? '' : ` step={${values.step}}`}${attributes(controls, values, ['disabled'])}>\n    ${values.range ? '<FieldTitle>Score range</FieldTitle>' : '<FieldLabel>Pass threshold</FieldLabel>'}\n    <SliderValue />\n    <SliderControl>\n      <SliderTrack>\n        <SliderIndicator />${values.range ? '\n        <SliderThumb aria-label="Lowest score" />\n        <SliderThumb aria-label="Highest score" />' : '\n        <SliderThumb />'}\n      </SliderTrack>\n    </SliderControl>\n  </Slider>\n</Field>`,
});
