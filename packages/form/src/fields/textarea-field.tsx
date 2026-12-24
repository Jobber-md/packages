'use client';

import { memo } from 'react';
import type { ReactNode } from 'react';

import { FieldDescription, FieldErrors, FieldLabel } from '@jobber-space/components/field';
import { Textarea } from '@jobber-space/components/textarea';
import type { TextareaProps } from '@jobber-space/components/textarea';

import { FormField } from '../form-field.js';
import type { FieldRef, Writes } from '../use-form.js';
import type { EmptyText, TextValue } from './text-field.js';

interface TextareaFieldProps<V extends TextValue> extends Pick<
  TextareaProps,
  // `required` tells assistive technology and the Field; the form's schema checks it.
  'placeholder' | 'rows' | 'maxLength' | 'autoResize' | 'required' | 'disabled'
> {
  /** A text: `string`, or an optional one, `string | null` or `string | undefined`. */
  field: FieldRef<V> & Writes<V, string>;
  label: ReactNode;
  /** Shown under the text, above its errors. */
  description?: ReactNode;
  /** What an empty text stores: `''` by default, or `null` / `undefined` where the path takes it. */
  empty?: EmptyText<V>;
}

/**
 * A text of several lines of a form, growing with what is typed:
 * `<TextareaField field={form.field('notes')} label={…} />`
 */
function TextareaFieldOf<V extends TextValue>(allProps: TextareaFieldProps<V>) {
  const { field, label, description, empty, ...props } = allProps;
  // Read from the props, not defaulted: `empty={undefined}` is a choice, not a missing prop.
  const none = ('empty' in allProps ? empty : '') as V;

  return (
    <FormField<V> field={field}>
      {({ value, errors, onValueChange }) => (
        <>
          <FieldLabel>{label}</FieldLabel>
          <Textarea
            value={value ?? ''}
            onValueChange={(next) => onValueChange(next === '' ? none : (next as V))}
            {...props}
          />
          {description ? <FieldDescription>{description}</FieldDescription> : null}
          <FieldErrors errors={errors} />
        </>
      )}
    </FormField>
  );
}

// memo() loses the generic: the cast puts it back, its props unchanged.
export const TextareaField = memo(TextareaFieldOf) as typeof TextareaFieldOf;
