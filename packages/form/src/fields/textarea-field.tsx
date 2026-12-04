'use client';

import { memo } from 'react';
import type { ReactNode } from 'react';

import { Field, FieldDescription, FieldErrors, FieldLabel } from '@jobber-space/components/field';
import { Textarea } from '@jobber-space/components/textarea';
import type { TextareaProps } from '@jobber-space/components/textarea';

import { useField } from '../use-form.js';
import type { FieldRef } from '../use-form.js';

interface TextareaFieldProps extends Pick<
  TextareaProps,
  // `required` tells assistive technology and the Field; the form's schema checks it.
  'placeholder' | 'rows' | 'maxLength' | 'autoResize' | 'required' | 'disabled'
> {
  field: FieldRef<string>;
  label: ReactNode;
  /** Shown under the text, above its errors. */
  description?: ReactNode;
}

/**
 * A text of several lines of a form, growing with what is typed:
 * `<TextareaField field={form.field('notes')} label={…} />`
 */
export const TextareaField = memo(function TextareaField({
  field,
  label,
  description,
  ...props
}: TextareaFieldProps) {
  const { name, value, errors, onValueChange } = useField(field);

  return (
    <Field name={name} invalid={errors.length > 0}>
      <FieldLabel>{label}</FieldLabel>
      <Textarea value={value} onValueChange={(next) => onValueChange(next)} {...props} />
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      <FieldErrors errors={errors} />
    </Field>
  );
});
