import { FieldLegend, FieldSet } from '@jobber-space/components/fieldset';
import { Radio, RadioIndicator } from '@jobber-space/components/radio';
import { RadioGroup } from '@jobber-space/components/radio-group';
import { cn } from '@jobber-space/components/utils';

import { attributes, boolean, options } from '../controls';
import { defineStory } from '../story';

const controls = {
  layout: options(['column', 'row']),
  disabled: boolean(),
  readOnly: boolean(),
};

const scores = [
  { value: 'best', label: 'Best attempt' },
  { value: 'last', label: 'Last attempt' },
  { value: 'average', label: 'Average of attempts' },
];

export const radioGroupStory = defineStory({
  slug: 'radio-group',
  name: 'RadioGroup',
  category: 'inputs',
  about: 'Radios sharing one value, one tab stop and the arrow keys between them',
  module: '@jobber-space/components/radio-group',
  imports: 'RadioGroup',
  controls,
  matrix: ['layout'],
  render: ({ layout, disabled, readOnly }) => (
    <FieldSet>
      <FieldLegend>Score to keep</FieldLegend>
      <RadioGroup
        defaultValue="best"
        disabled={disabled}
        readOnly={readOnly}
        className={cn(layout === 'row' && 'flex-row flex-wrap gap-4')}
      >
        {scores.map((score) => (
          <label key={score.value} className="flex items-center gap-2 text-md text-neutral">
            <Radio value={score.value}>
              <RadioIndicator />
            </Radio>
            {score.label}
          </label>
        ))}
      </RadioGroup>
    </FieldSet>
  ),
  code: (values) =>
    `<FieldSet>\n  <FieldLegend>Score to keep</FieldLegend>\n  <RadioGroup defaultValue="best"${attributes(controls, values, ['disabled', 'readOnly'])}${values.layout === 'row' ? ' className="flex-row gap-4"' : ''}>\n    <label>\n      <Radio value="best">\n        <RadioIndicator />\n      </Radio>\n      Best attempt\n    </label>\n    …\n  </RadioGroup>\n</FieldSet>`,
});
