'use client';

import { memo } from 'react';
import type { ReactNode } from 'react';

import { Field, FieldDescription, FieldErrors, FieldLabel } from '@jobber-space/components/field';
import { Input } from '@jobber-space/components/input';
import type { InputProps } from '@jobber-space/components/input';

import { useField } from '../use-form.js';
import type { FieldRef } from '../use-form.js';

interface TextFieldProps extends Pick<
  InputProps,
  // `required` tells assistive technology and the Field (`data-required`); the form's
  // schema checks it, the browser doesn't (noValidate).
  'type' | 'autoComplete' | 'placeholder' | 'inputMode' | 'required'
> {
  field: FieldRef<string>;
  label: ReactNode;
  /** Shown under the input, above its errors. */
  description?: ReactNode;
}

/** A text input of a form: label, input, hint, its errors. `<TextField field={form.field('email')} label={…} />` */
export const TextField = memo(function TextField({
  field,
  label,
  description,
  ...props
}: TextFieldProps) {
  const { name, value, errors, onValueChange } = useField(field);

  return (
    <Field name={name} invalid={errors.length > 0}>
      <FieldLabel>{label}</FieldLabel>
      <Input value={value} onValueChange={(next) => onValueChange(next)} {...props} />
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      <FieldErrors errors={errors} />
    </Field>
  );
});
