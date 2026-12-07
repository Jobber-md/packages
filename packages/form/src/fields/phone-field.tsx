'use client';

import { memo } from 'react';
import type { ReactNode } from 'react';

import { Field, FieldDescription, FieldErrors, FieldLabel } from '@jobber-space/components/field';
import { PhoneInput } from '@jobber-space/components/phone-input';
import type { PhoneInputProps } from '@jobber-space/components/phone-input';

import { useFieldRoot } from '../field-root.js';
import { useControlIssue, useField } from '../use-form.js';
import type { FieldRef } from '../use-form.js';

interface PhoneFieldProps extends Pick<
  PhoneInputProps,
  | 'defaultCountry'
  | 'countries'
  | 'suggested'
  | 'locale'
  | 'placeholder'
  | 'required'
  | 'disabled'
  | 'countryLabel'
  | 'searchLabel'
  | 'emptyText'
  | 'suggestedLabel'
  | 'allLabel'
> {
  /** The number as E.164, `'+37369123456'`; `''` while blank. */
  field: FieldRef<string>;
  label: ReactNode;
  description?: ReactNode;
  /**
   * Under the field when it's left holding a number its country has none like, which holds
   * the submit: "Enter a phone number of this country." by default.
   */
  invalidText?: string;
}

/**
 * A phone number of a form, with its country (PhoneInput of @jobber-space/components):
 * `<PhoneField field={form.field('phone')} label={…} defaultCountry="MD" />`. Its own module
 * brings libphonenumber-js's metadata only to the pages that have one.
 */
export const PhoneField = memo(function PhoneField({
  field,
  label,
  description,
  invalidText = 'Enter a phone number of this country.',
  ...props
}: PhoneFieldProps) {
  const { name, value, errors, onValueChange, ...status } = useField(field);
  const root = useFieldRoot(status);
  const refuse = useControlIssue(field);

  return (
    <Field {...root} name={name} invalid={errors.length > 0} disabled={props.disabled}>
      <FieldLabel>{label}</FieldLabel>
      <PhoneInput
        value={value}
        onValueChange={(next) => onValueChange(next)}
        onInvalidChange={(invalid) => refuse(invalid ? { message: invalidText } : undefined)}
        {...props}
      />
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      <FieldErrors errors={errors} />
    </Field>
  );
});
