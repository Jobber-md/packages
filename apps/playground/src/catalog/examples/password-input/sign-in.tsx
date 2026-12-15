'use client';

import { Field, FieldLabel } from '@jobber-space/components/field';
import { PasswordInput, PasswordInputCapsLock } from '@jobber-space/components/password-input';

export default function SignIn() {
  return (
    <Field className="w-80">
      <FieldLabel>Password</FieldLabel>
      <PasswordInput name="password" autoComplete="current-password" />
      <PasswordInputCapsLock />
    </Field>
  );
}
