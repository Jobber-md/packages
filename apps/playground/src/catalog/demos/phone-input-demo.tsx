'use client';

import { useState } from 'react';

import { Field, FieldDescription, FieldError, FieldLabel } from '@jobber-space/components/field';
import { PhoneInput } from '@jobber-space/components/phone-input';
import type { PhoneInputProps } from '@jobber-space/components/phone-input';

/**
 * A phone field as a form has it: the value it keeps (E.164) under it, and the error once the
 * input is left with a number its country has none like.
 */
export function PhoneInputDemo({
  size,
  defaultCountry,
  suggested,
  limited,
  disabled,
}: {
  size: PhoneInputProps['size'];
  defaultCountry: string;
  suggested: boolean;
  limited: boolean;
  disabled: boolean;
}) {
  const [phone, setPhone] = useState('');
  const [invalid, setInvalid] = useState(false);

  return (
    <Field invalid={invalid} disabled={disabled} className="w-80">
      <FieldLabel>Phone</FieldLabel>
      <PhoneInput
        size={size}
        value={phone}
        onValueChange={setPhone}
        onInvalidChange={setInvalid}
        defaultCountry={defaultCountry === 'none' ? undefined : defaultCountry}
        suggested={suggested ? ['RO', 'UA', 'DE'] : undefined}
        countries={limited ? ['MD', 'RO', 'UA', 'DE', 'FR', 'US'] : undefined}
        disabled={disabled}
      />
      <FieldDescription>
        Kept as <code className="tabular-nums">{phone || '""'}</code>
      </FieldDescription>
      {invalid ? <FieldError match>No number like this in its country.</FieldError> : null}
    </Field>
  );
}
