import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@jobber-space/components/field';
import { fieldStyles } from '@jobber-space/components/field/styles';
import { Input } from '@jobber-space/components/input';

import { attributes, boolean, variantsOf } from '../controls';
import { defineStory } from '../story';

const controls = {
  ...variantsOf(fieldStyles, ['orientation']),
  description: boolean(true),
  invalid: boolean(),
  disabled: boolean(),
};

export const fieldStory = defineStory({
  slug: 'field',
  name: 'Field',
  category: 'inputs',
  about: 'A label, a control, a description and an error, wired together; stacked or in a row',
  module: '@jobber-space/components/field',
  imports: 'Field, FieldContent, FieldDescription, FieldError, FieldGroup, FieldLabel',
  controls,
  matrix: ['orientation'],
  render: ({ orientation, description, invalid, disabled }) => (
    <FieldGroup className="w-full max-w-2xl">
      <Field orientation={orientation} invalid={invalid} disabled={disabled}>
        <FieldContent>
          <FieldLabel>Work email</FieldLabel>
          {description && <FieldDescription>We send the invitation here.</FieldDescription>}
        </FieldContent>
        <Input type="email" defaultValue={invalid ? 'ana@' : 'ana@example.com'} />
        {invalid && <FieldError match>Enter a full email address.</FieldError>}
      </Field>
    </FieldGroup>
  ),
  code: (values) =>
    `<FieldGroup>\n  <Field${attributes(controls, values, ['orientation', 'invalid', 'disabled'])}>\n    <FieldContent>\n      <FieldLabel>Work email</FieldLabel>${values.description ? '\n      <FieldDescription>We send the invitation here.</FieldDescription>' : ''}\n    </FieldContent>\n    <Input type="email" />${values.invalid ? '\n    <FieldError match>Enter a full email address.</FieldError>' : ''}\n  </Field>\n</FieldGroup>`,
});
