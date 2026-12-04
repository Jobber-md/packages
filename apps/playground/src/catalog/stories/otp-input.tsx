import { Field, FieldLabel } from '@jobber-space/components/field';
import { OTPInput } from '@jobber-space/components/otp-input';

import { boolean, options } from '../controls';
import { defineStory } from '../story';

const controls = {
  length: options(['6', '4']),
  separator: boolean(),
  disabled: boolean(),
  invalid: boolean(),
};

export const otpInputStory = defineStory({
  slug: 'otp-input',
  name: 'OTPInput',
  category: 'inputs',
  about: 'A one-time code: one real input under a slot per character',
  module: '@jobber-space/components/otp-input',
  imports: 'OTPInput',
  controls,
  render: ({ length, separator, disabled, invalid }) => {
    const size = Number(length);
    const half = size / 2;

    return (
      <Field invalid={invalid} disabled={disabled} className="items-center">
        <FieldLabel>Sign-in code</FieldLabel>
        <OTPInput
          maxLength={size}
          groups={separator ? [half, half] : undefined}
          disabled={disabled}
        />
      </Field>
    );
  },
  code: (values) => {
    const field = `${values.disabled ? ' disabled' : ''}${values.invalid ? ' invalid' : ''}`;
    const half = Number(values.length) / 2;
    const groups = values.separator ? ` groups={[${half}, ${half}]}` : '';

    return `<Field${field}>\n  <FieldLabel>Sign-in code</FieldLabel>\n  <OTPInput maxLength={${values.length}}${groups}${values.disabled ? ' disabled' : ''} />\n</Field>`;
  },
});
