'use client';

import { memo } from 'react';
import type { ReactNode } from 'react';

import { Field, FieldDescription, FieldErrors, FieldLabel } from '@jobber-space/components/field';
import {
  NumberInput,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
  NumberInputControl,
} from '@jobber-space/components/number-input';

import { useFieldRoot } from '../field-root.js';
import { useField } from '../use-form.js';
import type { FieldRef, Writes } from '../use-form.js';

/** What a number field's path holds: a number, or `null` / `undefined` for none. */
type NumberValue = number | null | undefined;

/**
 * What an emptied input stores, as the path allows: `null` by default where it takes `null`;
 * `undefined` said where it takes only that; and `'keep'` where it takes a number alone, an
 * empty input storing nothing and showing the number again once it's left.
 */
type NumberEmpty<V> = null extends V
  ? { empty?: Extract<V, null | undefined> }
  : undefined extends V
    ? { empty: undefined }
    : { empty: 'keep' };

interface NumberFieldBase<V extends NumberValue> {
  /** A number: `number | null` ("no limit"), `number | undefined`, or `number` that must be there. */
  field: FieldRef<V> & Writes<V, number>;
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

type NumberFieldProps<V extends NumberValue> = NumberFieldBase<V> & NumberEmpty<V>;

/**
 * A number input with steppers of a form: `<NumberField field={form.field('dueDays')} label={…} />`.
 * A path of `number` alone takes `empty="keep"`: it is empty until typed, and can't be emptied.
 */
function NumberFieldOf<V extends NumberValue>(props: NumberFieldProps<V>) {
  const { field, label, description, min, max, placeholder, step = 1, required } = props;
  const { name, value, errors, onValueChange, ...status } = useField<V>(field);
  const root = useFieldRoot(status);
  // Read from the props, not defaulted: `empty={undefined}` is a choice, not a missing prop.
  const empty = 'empty' in props ? props.empty : null;

  return (
    <Field {...root} name={name} invalid={errors.length > 0}>
      <FieldLabel>{label}</FieldLabel>
      <NumberInput
        required={required}
        value={value ?? null}
        onValueChange={(next) => {
          if (next !== null) {
            onValueChange(next as V);
          } else if (empty !== 'keep') {
            onValueChange(empty as V);
          }
        }}
        min={min}
        max={max}
        step={step}
        className="w-full max-w-48"
      >
        <NumberInputGroup>
          <NumberInputDecrement />
          <NumberInputControl placeholder={placeholder} />
          <NumberInputIncrement />
        </NumberInputGroup>
      </NumberInput>
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      <FieldErrors errors={errors} />
    </Field>
  );
}

// memo() loses the generic: the cast puts it back, its props unchanged.
export const NumberField = memo(NumberFieldOf) as typeof NumberFieldOf;
