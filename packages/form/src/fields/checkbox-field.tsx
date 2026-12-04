'use client';

import { memo } from 'react';
import type { ReactNode } from 'react';

import { Checkbox, CheckboxIndicator } from '@jobber-space/components/checkbox';
import { Field, FieldDescription, FieldErrors, FieldLabel } from '@jobber-space/components/field';

import { useField } from '../use-form.js';
import type { FieldRef } from '../use-form.js';

interface CheckboxFieldProps {
  field: FieldRef<boolean>;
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
export const CheckboxField = memo(function CheckboxField({
  field,
  label,
  description,
  disabled,
}: CheckboxFieldProps) {
  const { name, value, errors, onValueChange } = useField(field);

  return (
    <Field name={name} invalid={errors.length > 0} disabled={disabled}>
      <div className="flex items-start gap-2.5">
        <Checkbox
          checked={value}
          onCheckedChange={(checked) => onValueChange(checked === true)}
          className="mt-0.5"
        >
          <CheckboxIndicator />
        </Checkbox>
        <div className="flex min-w-0 flex-col gap-1">
          <FieldLabel className="text-md font-normal">{label}</FieldLabel>
          {description ? <FieldDescription>{description}</FieldDescription> : null}
        </div>
      </div>
      <FieldErrors errors={errors} />
    </Field>
  );
});
