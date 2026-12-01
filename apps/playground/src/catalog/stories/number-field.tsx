import { Field, FieldLabel } from '@jobber-space/components/field';
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
} from '@jobber-space/components/number-field';

import { attributes, boolean, options } from '../controls';
import { defineStory } from '../story';

const controls = {
  step: options(['5', '1', '0.5']),
  disabled: boolean(),
  invalid: boolean(),
};

export const numberFieldStory = defineStory({
  slug: 'number-field',
  name: 'NumberField',
  category: 'inputs',
  about: 'A number typed or stepped, clamped to its bounds and formatted in the page language',
  module: '@jobber-space/components/number-field',
  imports:
    'NumberField, NumberFieldDecrement, NumberFieldGroup, NumberFieldIncrement, NumberFieldInput',
  controls,
  compact: true,
  matrix: ['disabled', 'invalid'],
  render: ({ step, disabled, invalid }) => (
    <Field invalid={invalid} disabled={disabled} className="w-40">
      <FieldLabel>Pass threshold</FieldLabel>
      <NumberField defaultValue={70} min={0} max={100} step={Number(step)} disabled={disabled}>
        <NumberFieldGroup>
          <NumberFieldDecrement />
          <NumberFieldInput />
          <NumberFieldIncrement />
        </NumberFieldGroup>
      </NumberField>
    </Field>
  ),
  code: (values) =>
    `<Field${attributes(controls, values, ['disabled', 'invalid'])}>\n  <FieldLabel>Pass threshold</FieldLabel>\n  <NumberField value={threshold} onValueChange={setThreshold} min={0} max={100} step={${values.step}}${attributes(controls, values, ['disabled'])}>\n    <NumberFieldGroup>\n      <NumberFieldDecrement />\n      <NumberFieldInput />\n      <NumberFieldIncrement />\n    </NumberFieldGroup>\n  </NumberField>\n</Field>`,
});
