'use client';

import { memo } from 'react';
import type { ReactNode } from 'react';

import {
  FieldContent,
  FieldDescription,
  FieldErrors,
  FieldLabel,
} from '@jobber-space/components/field';
import { Switch, SwitchThumb } from '@jobber-space/components/switch';

import { FormField } from '../form-field.js';
import type { FieldRef, Writes } from '../use-form.js';

interface SwitchFieldProps<V extends boolean | undefined> {
  /** On or off, or `boolean | undefined` for one with a default in the schema: unset is off. */
  field: FieldRef<V> & Writes<V, boolean>;
  label: ReactNode;
  /** Under the label: what turning it on does. */
  description?: ReactNode;
  disabled?: boolean;
}

/**
 * A setting of a form that is on or off: the words on the left, the switch on the right.
 * `<SwitchField field={form.field('notify')} label={…} description={…} />`
 */
function SwitchFieldOf<V extends boolean | undefined>({
  field,
  label,
  description,
  disabled,
}: SwitchFieldProps<V>) {
  return (
    // A row, by its mark alone: how it is laid out is field.css's and form.css's.
    <FormField<V> field={field} disabled={disabled} data-form-part="switch">
      {({ value, errors, onValueChange }) => (
        <>
          <FieldContent>
            <FieldLabel>{label}</FieldLabel>
            {description ? <FieldDescription>{description}</FieldDescription> : null}
          </FieldContent>
          <Switch
            checked={value ?? false}
            onCheckedChange={(checked) => onValueChange(checked as V)}
          >
            <SwitchThumb />
          </Switch>
          <FieldErrors errors={errors} />
        </>
      )}
    </FormField>
  );
}

// memo() loses the generic: the cast puts it back, its props unchanged.
export const SwitchField = memo(SwitchFieldOf) as typeof SwitchFieldOf;
