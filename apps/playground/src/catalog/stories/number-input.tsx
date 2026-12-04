import { Field, FieldLabel } from '@jobber-space/components/field';
import {
  NumberInput,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
  NumberInputControl,
} from '@jobber-space/components/number-input';
import { numberInputStyles } from '@jobber-space/components/number-input/styles';

import { attributes, boolean, options, variantsOf } from '../controls';
import { defineStory } from '../story';

const controls = {
  ...variantsOf(numberInputStyles, ['size']),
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
  imports:
    'NumberInput, NumberInputDecrement, NumberInputGroup, NumberInputIncrement, NumberInputControl',
  controls,
  compact: 'disabled',
  render: ({ size, step, disabled, invalid }) => (
    <Field invalid={invalid} disabled={disabled} className="w-40">
      <FieldLabel>Pass threshold</FieldLabel>
      <NumberInput defaultValue={70} min={0} max={100} step={Number(step)} disabled={disabled}>
        <NumberInputGroup size={size}>
          <NumberInputDecrement />
          <NumberInputControl />
          <NumberInputIncrement />
        </NumberInputGroup>
      </NumberInput>
    </Field>
  ),
  code: (values) =>
    `<Field${attributes(controls, values, ['disabled', 'invalid'])}>\n  <FieldLabel>Pass threshold</FieldLabel>\n  <NumberInput value={threshold} onValueChange={setThreshold} min={0} max={100} step={${values.step}}${attributes(controls, values, ['disabled'])}>\n    <NumberInputGroup${attributes(controls, values, ['size'])}>\n      <NumberInputDecrement />\n      <NumberInputControl />\n      <NumberInputIncrement />\n    </NumberInputGroup>\n  </NumberInput>\n</Field>`,
});
