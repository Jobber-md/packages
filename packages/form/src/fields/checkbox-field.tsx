'use client';

import { memo } from 'react';
import type { ReactNode } from 'react';

import { Checkbox, CheckboxIndicator } from '@jobber-space/components/checkbox';
import { FieldDescription, FieldErrors, FieldLabel } from '@jobber-space/components/field';

import { FormField } from '../form-field.js';
import type { FieldRef, Writes } from '../use-form.js';

interface CheckboxFieldProps<V extends boolean | undefined> {
  /** A yes or no, or `boolean | undefined` for one with a default in the schema: unset is unticked. */
  field: FieldRef<V> & Writes<V, boolean>;
  /** Beside the box; pressing it ticks the box too. */
  label: ReactNode;
  /** Under the label, above its errors. */
  description?: ReactNode;
  disabled?: boolean;
}

/**
 * One yes or no of a form, a box with its label beside it: `<CheckboxField
 * field={form.field('consent')} label={…} />`. A choice of several is a SelectField or a
 * ComboboxField with `multiple`; a setting that takes effect is a SwitchField.
 */
function CheckboxFieldOf<V extends boolean | undefined>({
  field,
  label,
  description,
  disabled,
}: CheckboxFieldProps<V>) {
  return (
    <FormField<V> field={field} disabled={disabled}>
      {({ value, errors, onValueChange }) => (
        <>
          <div data-slot="form-checkbox-row">
            <Checkbox
              checked={value ?? false}
              onCheckedChange={(checked) => onValueChange((checked === true) as V)}
              data-form-part="checkbox"
            >
              <CheckboxIndicator />
            </Checkbox>
            <div data-slot="form-checkbox-text">
              <FieldLabel data-form-part="checkbox-label">{label}</FieldLabel>
              {description ? <FieldDescription>{description}</FieldDescription> : null}
            </div>
          </div>
          <FieldErrors errors={errors} />
        </>
      )}
    </FormField>
  );
}

// memo() loses the generic: the cast puts it back, its props unchanged.
export const CheckboxField = memo(CheckboxFieldOf) as typeof CheckboxFieldOf;
