'use client';

import { memo } from 'react';
import type { ReactNode } from 'react';

import { Field, FieldDescription, FieldErrors, FieldLabel } from '@jobber-space/components/field';
import {
  Select,
  SelectContent,
  SelectIcon,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@jobber-space/components/select';

import { useFieldRoot } from '../field-root.js';
import { useField } from '../use-form.js';
import type { FieldRef } from '../use-form.js';

export interface SelectFieldOption<V extends string = string> {
  value: V;
  label: string;
}

/** What a select can hold: an id, or `null` / unset for none. */
type SelectValueOf = string | null | undefined;

interface SelectFieldProps<V extends SelectValueOf> {
  field: FieldRef<V>;
  label: ReactNode;
  /** The choices; data, like an input's value, not content. Typed by the field's value. */
  options: readonly NoInfer<SelectFieldOption<NonNullable<V>>>[];
  /** The label of the empty choice (`null`), first in the list: "Not set". None: a value is required. */
  emptyLabel?: string;
  description?: ReactNode;
}

/**
 * A select of a form whose value is an id or `null`: label, trigger, list, its error. Unlike
 * the composed parts of @jobber-space/components, a field takes its text and choices as
 * props. `<SelectField field={form.field('role')} options={…} />`, its options checked
 * against the path's value.
 */
function SelectFieldOf<V extends SelectValueOf>({
  field,
  label,
  options,
  emptyLabel,
  description,
}: SelectFieldProps<V>) {
  const { name, value, errors, onValueChange, ...status } = useField(field);
  const root = useFieldRoot(status);
  const items =
    emptyLabel === undefined ? options : [{ value: null, label: emptyLabel }, ...options];

  return (
    <Field {...root} name={name} invalid={errors.length > 0}>
      <FieldLabel>{label}</FieldLabel>
      <Select<NonNullable<V> | null>
        items={items}
        value={value ?? null}
        onValueChange={(next) => onValueChange(next as V)}
      >
        <SelectTrigger>
          <SelectValue />
          <SelectIcon />
        </SelectTrigger>
        <SelectContent>
          {items.map((item) => (
            <SelectItem key={item.value ?? ''} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      <FieldErrors errors={errors} />
    </Field>
  );
}

// memo() loses the generic: the cast puts it back, its props unchanged.
export const SelectField = memo(SelectFieldOf) as typeof SelectFieldOf;
