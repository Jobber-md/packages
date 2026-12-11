'use client';

import { memo } from 'react';
import type { ReactNode } from 'react';

import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxStatus,
  ComboboxValue,
} from '@jobber-space/components/combobox';
import { Field, FieldDescription, FieldErrors, FieldLabel } from '@jobber-space/components/field';
import { ControlSkeleton } from '@jobber-space/components/skeleton';

import { useFieldRoot } from '../field-root.js';
import { useField } from '../use-form.js';
import type { FieldRef, Writes } from '../use-form.js';

/** What an option of a combobox can be: an id, or a number (a code, a year). */
export type ComboboxFieldValue = string | number;

export interface ComboboxFieldOption<V extends ComboboxFieldValue = string> {
  value: V;
  label: string;
  /** More words the search finds it by: a code, another name. */
  keywords?: readonly string[];
  /** A line under the label in the list ("Can manage billing"); the search reads the label alone. */
  description?: string;
  disabled?: boolean;
}

/**
 * How typing narrows the options: `'contains'` (the default) or `'startsWith'` the label or a
 * keyword; a function of an option and the text, whose number also sorts them, best first;
 * or `false` to keep them all, for options a server has already searched.
 */
export type ComboboxFieldFilter<V extends ComboboxFieldValue> =
  | 'contains'
  | 'startsWith'
  | false
  | ((option: ComboboxFieldOption<V>, query: string) => boolean | number);

/** What a combobox's path can hold: one value, `null` (or unset) for none, or a list of them. */
type ComboboxPath = ComboboxFieldValue | null | undefined | readonly ComboboxFieldValue[];

/** The value of one option of a path: an item of its list, or the value itself without its none. */
type OptionOf<V> = Extract<
  NonNullable<V> extends readonly (infer Item)[] ? Item : NonNullable<V>,
  ComboboxFieldValue
>;

/**
 * One value, or a list with `multiple`, as the path holds. One value is cleared to `null`,
 * so its path takes `null`; a list is cleared to `[]`.
 */
type ComboboxMode<V> =
  NonNullable<V> extends readonly ComboboxFieldValue[]
    ? {
        /** The chosen options' values, as chips in the field. */
        multiple: true;
        /** A chip's remove button: "Remove Greeting" by default. */
        removeLabel?: (label: string) => string;
        showLabel?: never;
      }
    : {
        multiple?: false;
        /** The button that opens the list: "Show options" by default. */
        showLabel?: string;
        removeLabel?: never;
      };

interface ComboboxFieldBase<V extends ComboboxPath> {
  /** One value (`string` or `number`, with `null` for none), or a list of them. */
  field: FieldRef<V> & Writes<V, NonNullable<V> extends readonly unknown[] ? OptionOf<V>[] : null>;
  label: ReactNode;
  /**
   * The choices; data, not content. Typed by the field's value. `undefined` until they first
   * come: a skeleton stands in for the field, the value kept. Options a server searches keep
   * the chosen ones among them, which the field shows by their labels.
   */
  options: readonly NoInfer<ComboboxFieldOption<OptionOf<V>>>[] | undefined;
  description?: ReactNode;
  /** In the input while nothing is typed: "Search skills". */
  placeholder?: string;
  /** How typing narrows the options; see `ComboboxFieldFilter`. */
  filter?: NoInfer<ComboboxFieldFilter<OptionOf<V>>>;
  /** What is typed, as it changes: for options a server searches, with `filter={false}`. */
  onQueryChange?: (query: string) => void;
  /** Whether options a server searches are on their way: the list says so at its end. */
  loading?: boolean;
  /** What the list says, and a screen reader hears, while options load: "Loading…" by default. */
  loadingText?: string;
  /** What the list says when the search finds nothing: "No results." by default. */
  emptyText?: string;
  /** The clear button's name: "Clear" by default. */
  clearLabel?: string;
  disabled?: boolean;
}

type ComboboxFieldProps<V extends ComboboxPath> = ComboboxFieldBase<V> & ComboboxMode<V>;

type Option = ComboboxFieldOption<ComboboxFieldValue>;

/** The kit's filter of the options' data, from the field's of options. */
function filterOf(filter: ComboboxFieldFilter<ComboboxFieldValue>, options: readonly Option[]) {
  if (typeof filter !== 'function') {
    return filter;
  }

  const byValue = new Map(options.map((option) => [option.value, option]));

  return (item: { value: unknown }, query: string) => {
    const option = byValue.get(item.value as ComboboxFieldValue);

    return option ? filter(option, query) : false;
  };
}

/**
 * A choice from a long list of a form, typed to filter it: one value (`string | number`, or
 * `null` for none), or with `multiple` a list of them as chips. The form keeps the values,
 * never the options.
 *
 * ```tsx
 * <ComboboxField field={form.field('skill')} label={…} options={skills} placeholder={…} />
 * <ComboboxField multiple field={form.field('skills')} label={…} options={skills} />
 * <ComboboxField
 *   field={form.field('city')}
 *   label={…}
 *   options={cities.items}
 *   filter={false}
 *   loading={cities.status === 'loading'}
 *   onQueryChange={cities.setQuery}
 * />
 * ```
 */
function ComboboxFieldOf<V extends ComboboxPath>(props: ComboboxFieldProps<V>) {
  const {
    label,
    options,
    description,
    placeholder,
    filter,
    onQueryChange,
    loading = false,
    loadingText = 'Loading…',
    emptyText = 'No results.',
    clearLabel = 'Clear',
    disabled,
  } = props;

  // One binding for both modes: the props' union already ties the value to its mode.
  const { name, value, errors, onValueChange, ...status } = useField(
    props.field as unknown as FieldRef<ComboboxPath>,
  );
  const root = useFieldRoot(status);

  let control: ReactNode;

  if (options === undefined) {
    // The skeleton is hidden from assistive technology, so the field says it loads itself.
    control = (
      <>
        <ControlSkeleton />
        <span data-slot="form-loading-text">{loadingText}</span>
      </>
    );
  } else {
    const list = (
      <ComboboxContent>
        {/* While results load, "Loading…" says it: not "No results." over a search not yet answered. */}
        <ComboboxEmpty>
          {(state) => (state.empty && !state.loading ? emptyText : null)}
        </ComboboxEmpty>
        <ComboboxList>
          {options.map((option) => (
            <ComboboxItem
              key={option.value}
              value={option.value}
              label={option.label}
              description={option.description}
              disabled={option.disabled}
            >
              {option.label}
            </ComboboxItem>
          ))}
        </ComboboxList>
        {/* At the list's end, only while options come: otherwise ui-sdk says the count of results itself. */}
        {loading ? <ComboboxStatus>{loadingText}</ComboboxStatus> : null}
      </ComboboxContent>
    );

    // The options as ui-sdk's data, which its typing and keyboard read before the list renders.
    const items = options.map((option) => ({
      value: option.value,
      label: option.label,
      ...(option.keywords && { keywords: [...option.keywords] }),
      ...(option.disabled && { disabled: true }),
    }));

    const common = {
      items,
      disabled,
      onQueryChange,
      status: loading ? ('loading' as const) : ('idle' as const),
      ...(filter !== undefined && {
        filter: filterOf(filter as ComboboxFieldFilter<ComboboxFieldValue>, options),
      }),
    };

    control = props.multiple ? (
      <Combobox<ComboboxFieldValue, true>
        multiple
        value={Array.isArray(value) ? value : []}
        onValueChange={(next) => onValueChange([...next])}
        {...common}
      >
        <ComboboxChips>
          <ComboboxValue>
            {(state) =>
              (state.value as ComboboxFieldValue[]).map((chosen, index) => {
                const chosenLabel = state.labels[index] ?? String(chosen);

                return (
                  <ComboboxChip
                    key={chosen}
                    value={chosen}
                    removeLabel={(props.removeLabel ?? ((text) => `Remove ${text}`))(chosenLabel)}
                  >
                    {chosenLabel}
                  </ComboboxChip>
                );
              })
            }
          </ComboboxValue>
          <ComboboxInput placeholder={placeholder} showClear clearLabel={clearLabel} />
        </ComboboxChips>
        {list}
      </Combobox>
    ) : (
      <Combobox<ComboboxFieldValue>
        value={Array.isArray(value) ? null : ((value as ComboboxFieldValue | null) ?? null)}
        onValueChange={(next) => onValueChange(next)}
        {...common}
      >
        <ComboboxInput
          placeholder={placeholder}
          showClear
          clearLabel={clearLabel}
          triggerLabel={props.showLabel ?? 'Show options'}
        />
        {list}
      </Combobox>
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
export const ComboboxField = memo(ComboboxFieldOf) as typeof ComboboxFieldOf;
