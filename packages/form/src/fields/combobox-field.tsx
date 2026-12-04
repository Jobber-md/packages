'use client';

import { memo } from 'react';
import type { ReactNode } from 'react';

import {
  Combobox,
  ComboboxChip,
  ComboboxChipRemove,
  ComboboxChips,
  ComboboxClear,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxInputGroup,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxList,
  ComboboxTrigger,
  ComboboxValue,
} from '@jobber-space/components/combobox';
import { Field, FieldDescription, FieldErrors, FieldLabel } from '@jobber-space/components/field';

import { useField } from '../use-form.js';
import type { FieldRef } from '../use-form.js';

export interface ComboboxFieldOption<V extends string = string> {
  value: V;
  label: string;
  /** More words the search finds it by: a code, another name. */
  keywords?: readonly string[];
  disabled?: boolean;
}

interface ComboboxFieldBase<V extends string> {
  label: ReactNode;
  /** The choices; data, not content. Typed by the field's value. */
  options: readonly NoInfer<ComboboxFieldOption<V>>[];
  description?: ReactNode;
  /** In the input while nothing is typed: "Search skills". */
  placeholder?: string;
  /** What the list says when the search finds nothing: "No results." by default. */
  emptyText?: string;
  /** The clear button's name: "Clear" by default. */
  clearLabel?: string;
  disabled?: boolean;
}

interface SingleComboboxField<V extends string> extends ComboboxFieldBase<V> {
  multiple?: false;
  /** One of the options' values, or `null` for none. */
  field: FieldRef<V | null>;
  /** The button that opens the list: "Show options" by default. */
  showLabel?: string;
}

interface MultipleComboboxField<V extends string> extends ComboboxFieldBase<V> {
  multiple: true;
  /** The chosen options' values, as chips in the field. */
  field: FieldRef<V[]>;
  /** A chip's remove button: "Remove Greeting" by default. */
  removeLabel?: (label: string) => string;
}

type ComboboxFieldProps<V extends string> = SingleComboboxField<V> | MultipleComboboxField<V>;

/**
 * A choice from a long list of a form, typed to filter it: one value (`string | null`), or
 * with `multiple` a list of them as chips. The form keeps the values, never the options.
 *
 * ```tsx
 * <ComboboxField field={form.field('skill')} label={…} options={skills} placeholder={…} />
 * <ComboboxField multiple field={form.field('skills')} label={…} options={skills} />
 * ```
 */
function ComboboxFieldOf<V extends string>(props: ComboboxFieldProps<V>) {
  const {
    label,
    options,
    description,
    placeholder,
    emptyText = 'No results.',
    clearLabel = 'Clear',
    disabled,
  } = props;

  const { name, value, errors, onValueChange } = useField(props.field as FieldRef<V | null | V[]>);

  const list = (
    <ComboboxContent>
      <ComboboxEmpty>{emptyText}</ComboboxEmpty>
      <ComboboxList>
        {options.map((option) => (
          <ComboboxItem
            key={option.value}
            value={option.value}
            label={option.label}
            disabled={option.disabled}
          >
            <ComboboxItemIndicator />
            {option.label}
          </ComboboxItem>
        ))}
      </ComboboxList>
    </ComboboxContent>
  );

  const items = options.map(({ value: optionValue, label: optionLabel, keywords }) => ({
    value: optionValue,
    label: optionLabel,
    ...(keywords && { keywords: [...keywords] }),
  }));

  return (
    <Field name={name} invalid={errors.length > 0} disabled={disabled}>
      <FieldLabel>{label}</FieldLabel>
      {props.multiple ? (
        <Combobox<V, true>
          multiple
          items={items}
          value={(value as V[] | null) ?? []}
          onValueChange={(next) => onValueChange([...next])}
          disabled={disabled}
        >
          <ComboboxChips>
            <ComboboxValue>
              {(state) =>
                (state.value as V[]).map((chosen, index) => {
                  const chosenLabel = state.labels[index] ?? chosen;

                  return (
                    <ComboboxChip key={chosen} value={chosen}>
                      {chosenLabel}
                      <ComboboxChipRemove
                        aria-label={(props.removeLabel ?? ((text) => `Remove ${text}`))(
                          chosenLabel,
                        )}
                      />
                    </ComboboxChip>
                  );
                })
              }
            </ComboboxValue>
            <ComboboxInput placeholder={placeholder} />
            <ComboboxClear aria-label={clearLabel} />
          </ComboboxChips>
          {list}
        </Combobox>
      ) : (
        <Combobox<V>
          items={items}
          value={(value as V | null) ?? null}
          onValueChange={(next) => onValueChange(next)}
          disabled={disabled}
        >
          <ComboboxInputGroup>
            <ComboboxInput placeholder={placeholder} />
            <ComboboxClear aria-label={clearLabel} />
            <ComboboxTrigger aria-label={props.showLabel ?? 'Show options'} />
          </ComboboxInputGroup>
          {list}
        </Combobox>
      )}
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      <FieldErrors errors={errors} />
    </Field>
  );
}

// memo() loses the generic: the cast puts it back, its props unchanged.
export const ComboboxField = memo(ComboboxFieldOf) as typeof ComboboxFieldOf;
