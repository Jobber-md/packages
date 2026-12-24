'use client';

import type { ReactNode } from 'react';

import { Field } from '@jobber-space/components/field';
import type { FieldProps } from '@jobber-space/components/field';

import { useFieldRoot } from './field-root.js';
import { useField } from './use-form.js';
import type { FieldBinding, FieldRef } from './use-form.js';

/**
 * A Field's props but those the form gives it. `onFocus` and `onBlur` are how it learns that the
 * person has left the field, so neither can be written over.
 */
type RootProps = Omit<FieldProps, 'name' | 'invalid' | 'children' | 'onFocus' | 'onBlur'>;

export interface FormFieldProps<Value> extends RootProps {
  field: FieldRef<Value>;
  /** The label, the control, the hint and the errors, in the order the app wants them. */
  children: (binding: FieldBinding<Value>) => ReactNode;
}

/**
 * A Field bound to a path of the form: its name, whether it is invalid, `data-touched` and
 * `data-dirty` to style by, and its blur once focus has left all of its parts. What stands in it
 * is the caller's, given the binding:
 *
 * ```tsx
 * <FormField field={form.field('contact')}>
 *   {({ value, errors, onValueChange }) => (
 *     <>
 *       <FieldLabel>Contact</FieldLabel>
 *       <RadioGroup value={value} onValueChange={onValueChange}>…</RadioGroup>
 *       <FieldErrors errors={errors} />
 *     </>
 *   )}
 * </FormField>
 * ```
 *
 * It takes the Field's other props (`orientation`, `disabled`, `className`). The package's own
 * fields are made of it.
 */
export function FormField<Value>({ field, children, ...props }: FormFieldProps<Value>) {
  const binding = useField(field);
  const root = useFieldRoot(binding);

  return (
    <Field {...props} {...root} name={binding.name} invalid={binding.errors.length > 0}>
      {children(binding)}
    </Field>
  );
}
