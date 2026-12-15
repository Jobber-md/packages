'use client';

import { useState } from 'react';

import { Field, FieldDescription, FieldLabel } from '@jobber-space/components/field';
import {
  PasswordInput,
  PasswordInputCapsLock,
  PasswordInputControl,
  PasswordInputToggle,
} from '@jobber-space/components/password-input';

const minimum = 10;

export default function NewPassword() {
  const [password, setPassword] = useState('');

  const missing = minimum - password.length;

  return (
    <Field className="w-80">
      <FieldLabel>New password</FieldLabel>
      <PasswordInput value={password} onValueChange={setPassword} autoComplete="new-password">
        <PasswordInputControl placeholder={`At least ${minimum} characters`} />
        <PasswordInputToggle />
      </PasswordInput>
      <PasswordInputCapsLock />
      <FieldDescription>
        {missing > 0 ? `${missing} more characters to go.` : 'Long enough.'}
      </FieldDescription>
    </Field>
  );
}
