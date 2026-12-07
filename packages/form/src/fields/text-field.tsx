'use client';

import { memo } from 'react';
import type { ReactNode } from 'react';

import { Field, FieldDescription, FieldErrors, FieldLabel } from '@jobber-space/components/field';
import { Input } from '@jobber-space/components/input';
import type { InputProps } from '@jobber-space/components/input';

import { useFieldRoot } from '../field-root.js';
import { useField } from '../use-form.js';
import type { FieldRef, Writes } from '../use-form.js';

/** What a text field's path holds: a text, or `null` / `undefined` for none. */
export type TextValue = string | null | undefined;

/** What an empty input stores in a path of `Value`: `''`, or the path's own none. */
export type EmptyText<Value> = '' | Extract<Value, null | undefined>;

interface TextFieldProps<V extends TextValue> extends Pick<
  InputProps,
  // `required` tells assistive technology and the Field (`data-required`); the form's
  // schema checks it, the browser doesn't (noValidate).
  'type' | 'autoComplete' | 'placeholder' | 'inputMode' | 'required'
> {
  /** A text: `string`, or an optional one, `string | null` or `string | undefined`. */
  field: FieldRef<V> & Writes<V, string>;
  label: ReactNode;
  /** Shown under the input, above its errors. */
  description?: ReactNode;
  /** What an empty input stores: `''` by default, or `null` / `undefined` where the path takes it. */
  empty?: EmptyText<V>;
}

/**
 * A text input of a form: label, input, hint, its errors. `<TextField field={form.field('email')} label={…} />`;
 * an optional text of an API, `string | null`, stores `null` when emptied with `empty={null}`.
 */
function TextFieldOf<V extends TextValue>(allProps: TextFieldProps<V>) {
  const { field, label, description, empty, ...props } = allProps;
  const { name, value, errors, onValueChange, ...status } = useField<V>(field);
  const root = useFieldRoot(status);
  // Read from the props, not defaulted: `empty={undefined}` is a choice, not a missing prop.
  const none = ('empty' in allProps ? empty : '') as V;

  return (
    <Field {...root} name={name} invalid={errors.length > 0}>
      <FieldLabel>{label}</FieldLabel>
      <Input
        value={value ?? ''}
        onValueChange={(next) => onValueChange(next === '' ? none : (next as V))}
        {...props}
      />
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      <FieldErrors errors={errors} />
    </Field>
  );
}

// memo() loses the generic: the cast puts it back, its props unchanged.
export const TextField = memo(TextFieldOf) as typeof TextFieldOf;
