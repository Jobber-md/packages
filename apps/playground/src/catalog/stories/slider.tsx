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
  showValue: boolean(),
  step: options(['1', '5', '10']),
  disabled: boolean(),
};

const thumbLabels = ['Lowest score', 'Highest score'];

export const sliderStory = defineStory({
  slug: 'slider',
  name: 'Slider',
  category: 'inputs',
  about: 'A number dragged along a track, or a range between two thumbs',
  module: '@jobber-space/components/slider',
  imports: 'Slider, SliderControl, SliderIndicator, SliderThumb, SliderTrack, SliderValue',
  controls,
  render: ({ range, showValue, step, disabled }) => {
    const label = range ? (
      <FieldTitle>Score range</FieldTitle>
    ) : (
      <FieldLabel>Pass threshold</FieldLabel>
    );

    return (
      <Field className="w-72">
        {showValue ? null : label}
        {/* Keyed by the thumbs: defaultValue is read once. */}
        <Slider
          key={String(range)}
          defaultValue={range ? [40, 80] : 70}
          step={Number(step)}
          disabled={disabled}
          thumbLabels={range ? thumbLabels : undefined}
        >
          {showValue ? (
            <>
              {label}
              <SliderValue />
              <SliderControl>
                <SliderTrack>
                  <SliderIndicator />
                  {range ? (
                    <>
                      <SliderThumb index={0} aria-label={thumbLabels[0]} />
                      <SliderThumb index={1} aria-label={thumbLabels[1]} />
                    </>
                  ) : (
                    <SliderThumb />
                  )}
                </SliderTrack>
              </SliderControl>
            </>
          ) : undefined}
        </Slider>
      </Field>
    );
  },
  code: (values) => {
    const label = values.range
      ? '<FieldTitle>Score range</FieldTitle>'
      : '<FieldLabel>Pass threshold</FieldLabel>';
    const root = `<Slider defaultValue={${values.range ? '[40, 80]' : '70'}}${values.step === '1' ? '' : ` step={${values.step}}`}${attributes(controls, values, ['disabled'])}`;

    if (!values.showValue) {
      return `<Field>\n  ${label}\n  ${root}${values.range ? " thumbLabels={['Lowest score', 'Highest score']}" : ''} />\n</Field>`;
    }

    return `<Field>\n  ${root}>\n    ${label}\n    <SliderValue />\n    <SliderControl>\n      <SliderTrack>\n        <SliderIndicator />${values.range ? '\n        <SliderThumb index={0} aria-label="Lowest score" />\n        <SliderThumb index={1} aria-label="Highest score" />' : '\n        <SliderThumb />'}\n      </SliderTrack>\n    </SliderControl>\n  </Slider>\n</Field>`;
  },
});
