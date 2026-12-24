'use client';

import { memo } from 'react';
import type { ReactNode } from 'react';

import { FieldDescription, FieldErrors, FieldLabel } from '@jobber-space/components/field';
import {
  NumberInput,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
  NumberInputControl,
} from '@jobber-space/components/number-input';

import { FormField } from '../form-field.js';
import { useControlIssue, useControlRefused } from '../use-form.js';
import type { FieldRef, Writes } from '../use-form.js';

/** What a number field's path holds: a number, or `null` / `undefined` for none. */
type NumberValue = number | null | undefined;

/**
 * What an emptied input stores, as the path allows: `null` by default where it takes `null`;
 * `undefined` said where it takes only that; and `'keep'` where it takes a number alone: an
 * erased input stores nothing, keeping the last number, and is an error of the field until
 * a number is typed, so a submit can't send a number the person no longer sees.
 */
type NumberEmpty<V> = null extends V
  ? { empty?: Extract<V, null | undefined>; requiredText?: never }
  : undefined extends V
    ? { empty: undefined; requiredText?: never }
    : {
        empty: 'keep';
        /** Under the field while it's erased, which holds the submit: "Enter a number." by default. */
        requiredText?: string;
      };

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
 * A path of `number` alone takes `empty="keep"`: erased, it stays empty with `requiredText`
 * under it and holds the submit, the form keeping the last number until another is typed.
 */
function NumberFieldOf<V extends NumberValue>(props: NumberFieldProps<V>) {
  const { field, label, description, min, max, placeholder, step = 1, required } = props;
  // Read from the props, not defaulted: `empty={undefined}` is a choice, not a missing prop.
  const empty = 'empty' in props ? props.empty : null;
  const refuse = useControlIssue(field);
  // Erased over a number that must be there: the input shows what the person left, empty,
  // not the number kept, or committing it (Enter, leaving it) would show the old one again.
  const erased = useControlRefused(field);

  return (
    <FormField<V> field={field}>
      {({ value, errors, onValueChange }) => (
        <>
          <FieldLabel>{label}</FieldLabel>
          <NumberInput
            required={required}
            value={erased ? null : (value ?? null)}
            onValueChange={(next) => {
              if (empty === 'keep') {
                refuse(
                  next === null ? { message: props.requiredText ?? 'Enter a number.' } : undefined,
                );
              }

              if (next !== null) {
                onValueChange(next as V);
              } else if (empty !== 'keep') {
                onValueChange(empty as V);
              }
            }}
            min={min}
            max={max}
            step={step}
            data-form-part="number"
          >
            <NumberInputGroup>
              <NumberInputDecrement />
              <NumberInputControl placeholder={placeholder} />
              <NumberInputIncrement />
            </NumberInputGroup>
          </NumberInput>
          {description ? <FieldDescription>{description}</FieldDescription> : null}
          <FieldErrors errors={errors} />
        </>
      )}
    </FormField>
  );
}

// memo() loses the generic: the cast puts it back, its props unchanged.
export const NumberField = memo(NumberFieldOf) as typeof NumberFieldOf;
