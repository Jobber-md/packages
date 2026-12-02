'use client';

import { memo } from 'react';
import type { ReactNode } from 'react';

import { Field, FieldDescription, FieldErrors, FieldLabel } from '@jobber-space/components/field';
import {
  NumberField as NumberFieldControl,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
} from '@jobber-space/components/number-field';

import { useField } from '../use-form.js';
import type { FieldRef } from '../use-form.js';

interface NumberFieldProps {
  /** A whole number, or `null` when empty ("no limit"). */
  field: FieldRef<number | null>;
  label: ReactNode;
  /** Shown under the input, above its errors. */
  description?: ReactNode;
  min?: number;
  max?: number;
  /** Shown while empty: what `null` means ("No limit"). */
  placeholder?: string;
  /**
   * 1 by default; 0.01 for points with hundredths. A typed value is clamped and snaps to
   * the steps counted from `min` when it's committed.
   */
  step?: number;
  /** Said to assistive technology and marked by the Field; the form's schema checks it. */
  required?: boolean;
}

/** A number input with steppers of a form: `<NumberField field={form.field('dueDays')} label={…} />` */
export const NumberField = memo(function NumberField({
  field,
  label,
  description,
  min,
  max,
  placeholder,
  step = 1,
  required,
}: NumberFieldProps) {
  const { name, value, errors, onValueChange } = useField(field);

  return (
    <Field name={name} invalid={errors.length > 0}>
      <FieldLabel>{label}</FieldLabel>
      <NumberFieldControl
        required={required}
        value={value}
        onValueChange={(next) => onValueChange(next)}
        min={min}
        max={max}
        step={step}
        className="w-full max-w-48"
      >
        <NumberFieldGroup>
          <NumberFieldDecrement />
          <NumberFieldInput placeholder={placeholder} />
          <NumberFieldIncrement />
        </NumberFieldGroup>
      </NumberFieldControl>
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      <FieldErrors errors={errors} />
    </Field>
  );
});
