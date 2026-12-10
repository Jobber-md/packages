import { Field, FieldLabel } from '@jobber-space/components/field';
import { NumberInput, numberInputVariants } from '@jobber-space/components/number-input';

import { attributes, boolean, options } from '../controls';
import { defineStory } from '../story';

const controls = {
  size: options(numberInputVariants.size, 'md'),
  step: options(['5', '1', '0.5']),
  disabled: boolean(),
  invalid: boolean(),
};

export const numberInputStory = defineStory({
  slug: 'number-input',
  name: 'NumberInput',
  category: 'inputs',
  about: 'A number typed or stepped, clamped to its bounds and formatted in the page language',
  module: '@jobber-space/components/number-input',
  imports: 'NumberInput',
  controls,
  compact: 'disabled',
  render: ({ size, step, disabled, invalid }) => (
    <Field invalid={invalid} disabled={disabled} className="w-40">
      <FieldLabel>Pass threshold</FieldLabel>
      <NumberInput
        size={size}
        defaultValue={70}
        min={0}
        max={100}
        step={Number(step)}
        disabled={disabled}
      />
    </Field>
  ),
  code: (values) =>
    `<Field${attributes(controls, values, ['disabled', 'invalid'])}>\n  <FieldLabel>Pass threshold</FieldLabel>\n  <NumberInput value={threshold} onValueChange={setThreshold} min={0} max={100} step={${values.step}}${attributes(controls, values, ['size', 'disabled'])} />\n</Field>`,
});
