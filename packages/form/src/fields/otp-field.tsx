'use client';

import { memo } from 'react';
import type { ReactNode } from 'react';

import { Field, FieldErrors, FieldLabel } from '@jobber-space/components/field';
import { OTPInput, OTPInputGroup, OTPInputSlot } from '@jobber-space/components/otp-input';

import { useFieldRoot } from '../field-root.js';
import { useField } from '../use-form.js';
import type { FieldRef } from '../use-form.js';

interface OtpFieldProps {
  field: FieldRef<string>;
  /** The code's name: what a screen reader calls its one input. */
  label: ReactNode;
  /** How many digits: the caller's, `LOGIN_CODE_LENGTH` for a sign-in code. */
  length: number;
  /** All the digits are in. */
  onComplete?: () => void;
  /** Said to assistive technology and marked by the Field; the form's schema checks it. */
  required?: boolean;
}

/**
 * A one-time code of a form: one input under a slot per digit, so typing, pasting and
 * autofill fill them all, phones offer the code from the SMS or the numeric keyboard.
 * `<OtpField field={form.field('code')} label={…} />`
 */
export const OtpField = memo(function OtpField({
  field,
  label,
  length,
  onComplete,
  required,
}: OtpFieldProps) {
  const { name, value, errors, onValueChange, ...status } = useField(field);
  const root = useFieldRoot(status);

  return (
    <Field {...root} name={name} invalid={errors.length > 0}>
      <FieldLabel>{label}</FieldLabel>
      <OTPInput
        required={required}
        maxLength={length}
        value={value}
        pattern="digits"
        inputMode="numeric"
        autoComplete="one-time-code"
        onValueChange={(next) => onValueChange(next)}
        onValueCommit={() => onComplete?.()}
      >
        <OTPInputGroup>
          {Array.from({ length }, (_, index) => (
            // A slot is its index: the character of the code it shows.
            <OTPInputSlot key={index} index={index} />
          ))}
        </OTPInputGroup>
      </OTPInput>
      <FieldErrors errors={errors} />
    </Field>
  );
});
