'use client';

import { memo } from 'react';
import type { ReactNode } from 'react';

import { FieldDescription, FieldErrors, FieldLabel } from '@jobber-space/components/field';
import {
  PasswordInput,
  PasswordInputCapsLock,
  PasswordInputControl,
  PasswordInputToggle,
} from '@jobber-space/components/password-input';

import { FormField } from '../form-field.js';
import type { FieldRef } from '../use-form.js';

interface PasswordFieldProps {
  field: FieldRef<string>;
  label: ReactNode;
  /** Shown under the input, above its errors: the length rule, or a new password's checklist. */
  description?: ReactNode;
  /** `current-password` (the default) to sign in, `new-password` to set one. */
  autoComplete?: 'current-password' | 'new-password';
  placeholder?: string;
  /** Said to assistive technology and marked by the Field; the form's schema checks it. */
  required?: boolean;
  /** The warning under the input while Caps Lock is on; "Caps Lock is on." by default. */
  capsLockText?: ReactNode;
  /** The show / hide button's name, the same in both states: "Show password" by default. */
  showLabel?: string;
}

/**
 * A password input of a form, with a show / hide button, its hint and errors. While Caps Lock
 * is on a warning shows under it (`capsLockText`): a password typed in capitals fails without
 * saying why. The show / hide button is named by
 * `showLabel` to a screen reader.
 * `<PasswordField field={form.field('password')} label={…} capsLockText={…} showLabel={…} />`
 */
export const PasswordField = memo(function PasswordField({
  field,
  label,
  description,
  autoComplete,
  placeholder,
  required,
  capsLockText,
  showLabel,
}: PasswordFieldProps) {
  return (
    <FormField field={field}>
      {({ value, errors, onValueChange }) => (
        <>
          <FieldLabel>{label}</FieldLabel>
          <PasswordInput
            value={value}
            autoComplete={autoComplete}
            required={required}
            onValueChange={(next) => onValueChange(next)}
          >
            <PasswordInputControl placeholder={placeholder} />
            <PasswordInputToggle aria-label={showLabel} />
          </PasswordInput>
          <PasswordInputCapsLock>{capsLockText}</PasswordInputCapsLock>
          {description ? <FieldDescription>{description}</FieldDescription> : null}
          <FieldErrors errors={errors} />
        </>
      )}
    </FormField>
  );
});
