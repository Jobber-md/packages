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
import { ControlSkeleton } from '@jobber-space/components/skeleton';

import { useFieldRoot } from '../field-root.js';
import { useField } from '../use-form.js';
import type { FieldRef } from '../use-form.js';

/** What an option of a select can be: an id, a number (a weekday), a yes or no. */
export type SelectFieldValue = string | number | boolean;

export interface SelectFieldOption<V extends SelectFieldValue = string> {
  value: V;
  label: string;
  /** A line under the label in the list ("Can manage billing"); the trigger shows the label alone. */
  description?: string;
  /** Shown, but can't be chosen; the keyboard skips it. A value already chosen stays. */
  disabled?: boolean;
}

/** What a select's path can hold: one value, `null` / unset for none, or a list of them. */
type SelectPath = SelectFieldValue | null | undefined | readonly SelectFieldValue[];

/** The value of one option of a path: an item of its list, or the value itself without its none. */
type OptionOf<V> = Extract<
  NonNullable<V> extends readonly (infer Item)[] ? Item : NonNullable<V>,
  SelectFieldValue
>;

/**
 * One value, or a list with `multiple`, as the path holds: a path of one value can't take
 * `multiple`, and a list can't do without it. The empty choice writes `null`, so only a
 * path that takes `null` has one.
 */
type SelectMode<V> =
  NonNullable<V> extends readonly SelectFieldValue[]
    ? {
        /** Several values, the path's list: choosing an option adds or removes it, the list staying open. */
        multiple: true;
        emptyLabel?: never;
      }
    : {
        multiple?: false;
        /** The label of the empty choice (`null`), first in the list: "Not set". None: a value is required. */
        emptyLabel?: null extends V ? string : never;
      };

interface SelectFieldBase<V extends SelectPath> {
  /** One value (`string`, `number`, `boolean`, with `null` or unset for none), or a list of them. */
  field: FieldRef<V>;
  label: ReactNode;
  /**
   * The choices; data, like an input's value, not content. Typed by the field's value.
   * `undefined` while they load: a skeleton stands in for the select, the value kept.
   */
  options: readonly NoInfer<SelectFieldOption<OptionOf<V>>>[] | undefined;
  description?: ReactNode;
  /** In the trigger while nothing is chosen: "Choose a team". */
  placeholder?: string;
  disabled?: boolean;
  /** What a screen reader hears while the options load: "Loading…" by default. */
  loadingText?: string;
}

type SelectFieldProps<V extends SelectPath> = SelectFieldBase<V> & SelectMode<V>;

type Item = Omit<SelectFieldOption, 'value'> & { value: SelectFieldValue | null };

function renderItems(items: readonly Item[]) {
  return (
    <SelectContent>
      {items.map((item) => (
        <SelectItem
          key={String(item.value)}
          value={item.value}
          description={item.description}
          // SelectItem's `disabled` takes no explicit `undefined` (ui-sdk's type).
          {...(item.disabled && { disabled: true })}
        >
          {item.label}
        </SelectItem>
      ))}
    </SelectContent>
  );
}

/**
 * A select of a form: label, trigger, list, its error. Its value is one of the options'
 * values (an id, a number, a yes or no) or `null`, or with `multiple` a list of them. Unlike
 * the composed parts of @jobber-space/components, a field takes its text and choices as
 * props, its options checked against the path's value. Options that load are `undefined`
 * until they come, a skeleton in the select's place.
 *
 * ```tsx
 * <SelectField field={form.field('role')} label="Role" options={roles} placeholder="Choose a role" />
 * <SelectField field={form.field('weekday')} label="Weekday" options={[{ value: 1, label: 'Monday' }, …]} />
 * <SelectField multiple field={form.field('teams')} label="Teams" options={teams.data} />
 * ```
 */
function SelectFieldOf<V extends SelectPath>(props: SelectFieldProps<V>) {
  const {
    label,
    options,
    emptyLabel,
    description,
    placeholder,
    disabled,
    loadingText = 'Loading…',
  } = props;

  // One binding for both modes: the props' union already ties the value to its mode.
  const { name, value, errors, onValueChange, ...status } = useField(
    props.field as unknown as FieldRef<SelectPath>,
  );
  const root = useFieldRoot(status);

  const trigger = (
    <SelectTrigger>
      <SelectValue />
      <SelectIcon />
    </SelectTrigger>
  );

  let control: ReactNode;

  if (options === undefined) {
    // The skeleton is hidden from assistive technology, so the field says it loads itself.
    control = (
      <>
        <ControlSkeleton />
        <span data-slot="form-loading-text">{loadingText}</span>
      </>
    );
  } else if (props.multiple) {
    control = (
      <Select<SelectFieldValue, true>
        multiple
        items={options}
        value={Array.isArray(value) ? value : []}
        onValueChange={(next) => onValueChange([...next])}
        placeholder={placeholder}
        disabled={disabled}
      >
        {trigger}
        {renderItems(options)}
      </Select>
    );
  } else {
    const items: readonly Item[] =
      emptyLabel === undefined ? options : [{ value: null, label: emptyLabel }, ...options];

    control = (
      <Select<SelectFieldValue | null>
        items={items}
        value={Array.isArray(value) ? null : ((value as SelectFieldValue | null) ?? null)}
        onValueChange={onValueChange}
        placeholder={placeholder}
        disabled={disabled}
      >
        {trigger}
        {renderItems(items)}
      </Select>
    );
  }

  return (
    <Field
      {...root}
      name={name}
      invalid={errors.length > 0}
      disabled={disabled}
      aria-busy={options === undefined || undefined}
    >
      <FieldLabel>{label}</FieldLabel>
      {control}
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      <FieldErrors errors={errors} />
    </Field>
  );
}

// memo() loses the generic: the cast puts it back, its props unchanged.
export const SelectField = memo(SelectFieldOf) as typeof SelectFieldOf;
