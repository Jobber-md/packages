import { MinusIcon } from 'lucide-react';

import { Field, FieldLabel } from '@jobber-space/components/field';
import {
  OTPInput,
  OTPInputGroup,
  OTPInputSeparator,
  OTPInputSlot,
} from '@jobber-space/components/otp-input';

import { boolean, options } from '../controls';
import { defineStory } from '../story';

const controls = {
  length: options(['6', '4']),
  separator: boolean(),
  disabled: boolean(),
  invalid: boolean(),
};

function slots(from: number, to: number) {
  return Array.from({ length: to - from }, (_, offset) => (
    <OTPInputSlot key={from + offset} index={from + offset} />
  ));
}

export const otpInputStory = defineStory({
  slug: 'otp-input',
  name: 'OTPInput',
  category: 'inputs',
  about: 'A one-time code: one real input under a slot per character',
  module: '@jobber-space/components/otp-input',
  imports: 'OTPInput, OTPInputGroup, OTPInputSeparator, OTPInputSlot',
  controls,
  matrix: ['length'],
  render: ({ length, separator, disabled, invalid }) => {
    const size = Number(length);
    const half = size / 2;

    return (
      <Field invalid={invalid} disabled={disabled} className="items-center">
        <FieldLabel>Sign-in code</FieldLabel>
        <OTPInput maxLength={size} disabled={disabled}>
          {separator ? (
            <>
              <OTPInputGroup>{slots(0, half)}</OTPInputGroup>
              <OTPInputSeparator>
                <MinusIcon aria-hidden />
              </OTPInputSeparator>
              <OTPInputGroup>{slots(half, size)}</OTPInputGroup>
            </>
          ) : (
            <OTPInputGroup>{slots(0, size)}</OTPInputGroup>
          )}
        </OTPInput>
      </Field>
    );
  },
  code: (values) => {
    const field = `${values.disabled ? ' disabled' : ''}${values.invalid ? ' invalid' : ''}`;
    const half = Number(values.length) / 2;

    const groups = values.separator
      ? `    <OTPInputGroup>\n      <OTPInputSlot index={0} />\n      …\n    </OTPInputGroup>\n    <OTPInputSeparator>\n      <MinusIcon aria-hidden />\n    </OTPInputSeparator>\n    <OTPInputGroup>\n      <OTPInputSlot index={${half}} />\n      …\n    </OTPInputGroup>`
      : '    <OTPInputGroup>\n      <OTPInputSlot index={0} />\n      …\n    </OTPInputGroup>';

    return `<Field${field}>\n  <FieldLabel>Sign-in code</FieldLabel>\n  <OTPInput maxLength={${values.length}}${values.disabled ? ' disabled' : ''}>\n${groups}\n  </OTPInput>\n</Field>`;
  },
});
