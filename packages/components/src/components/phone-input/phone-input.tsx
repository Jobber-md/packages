'use client';

import { Field as HeadlessField } from '@ui-sdk/react/field';
import { InputGroup as HeadlessInputGroup } from '@ui-sdk/react/input';
import { usePart, usePrimitive } from '@ui-sdk/react/primitive';
import * as HeadlessSelect from '@ui-sdk/react/select';
import { useId, useMemo, useRef } from 'react';
import type { ComponentProps } from 'react';

import { Flag } from '#/components/flag/flag.js';
import { InputGroupInput } from '#/components/input-group/input-group.js';
import {
  Select,
  SelectContent,
  SelectEmpty,
  SelectGroup,
  SelectGroupLabel,
  SelectInput,
  SelectItem,
  SelectList,
} from '#/components/select/select.js';
import { useLocale } from '#/locale/locale.js';
import { withLook } from '#/sdk/look.js';
import { withSlot } from '#/sdk/with-slot.js';
import type { LookAxis } from '#/variants/variant-lists.js';
import type { Look } from '#/variants/variant-of.js';

import { countryCode, examplePhone, phoneCountries, phoneInput } from './phone-input.primitive.js';
import type { PhoneCountry, PhoneInputOptions } from './phone-input.primitive.js';

/* A country's row in the list: its flag, its name, its calling code. */
const renderItem = (country: PhoneCountry) => (
  <SelectItem
    key={country.code}
    value={country.code}
    label={country.name}
    count={country.dial}
    icon={<Flag code={country.code} />}
  >
    {country.name}
  </SelectItem>
);

/* A country as the select's data: found by its name, its code and its calling code. */
const asData = (country: PhoneCountry) => ({
  value: country.code as string,
  label: country.name,
  keywords: [country.code, country.dial, country.dial.slice(1)],
});

type InputProps = ComponentProps<typeof InputGroupInput>;

export type PhoneInputProps = Omit<
  InputProps,
  'value' | 'defaultValue' | 'onValueChange' | 'onChange' | 'type' | 'className' | 'size'
> &
  // The four alone: an attribute given to it (`data-1p-ignore`) is its input's, so an axis of the
  // app's own would be too, and the box takes it by `className`.
  Pick<Look<'phone-input'>, LookAxis> & {
    /** The number as E.164 (`+37369123456`), `''` while blank. Pass it to control the input. */
    value?: string | undefined;
    /** The number it starts with, when uncontrolled. */
    defaultValue?: string | undefined;
    /** With the E.164 of what is typed, `''` while it is blank or its country still a `+…`. */
    onValueChange?: PhoneInputOptions['onValueChange'];
    /** Sets the number or the country from code (`createPhoneInputController`). */
    controller?: PhoneInputOptions['controller'];
    /** The country of a blank input (`MD`); the first suggested one too. */
    defaultCountry?: string | undefined;
    /** The countries it offers, and a pasted number may switch to; every one by default. */
    countries?: readonly string[] | undefined;
    /** The countries at the top of the list, after `defaultCountry`: the ones the app sees most. */
    suggested?: readonly string[] | undefined;
    /** The language of the countries' names; the LocaleProvider's by default, else the page's `lang`. */
    locale?: string | undefined;
    /**
     * When the input is left holding a number its country has none like, and again once it's
     * typed in again or gets another `value`: the form may say so. The input is `aria-invalid`
     * meanwhile.
     */
    onInvalidChange?: ((invalid: boolean) => void) | undefined;
    /** Classes of the group around the button and the input. */
    className?: string | undefined;
    /** The country button's name, from the chosen country's: "Country: Portugal" by default. */
    countryLabel?: ((name: string | undefined) => string) | undefined;
    /** The search field's name and placeholder: "Search countries" by default. */
    searchLabel?: string | undefined;
    /** What the list says when the search finds nothing: "No countries found." by default. */
    emptyText?: string | undefined;
    /** The heading over `defaultCountry` and `suggested`: "Suggested" by default. */
    suggestedLabel?: string | undefined;
    /** The heading over the rest: "All countries" by default. */
    allLabel?: string | undefined;
  };

/*
 * The number's field: the primitive's input, rendered as the kit's InputGroupInput (with the
 * caller's props), so the Field around it labels it and its look stays the kit's.
 */
function PhoneInputNumber(props: InputProps) {
  return usePart(phoneInput, 'input', {}, { render: <InputGroupInput {...props} /> }, 'input');
}

/**
 * A phone number with its country, on libphonenumber-js: the value is E.164 (`+37369123456`),
 * what shows is the national number grouped as its country writes it (`069 123 456`), with a
 * mobile number of the country as its placeholder. The country is picked from a list with a
 * search (by name, code or calling code), or read off a number typed or pasted with its `+`
 * or `00`; a key that would make the number longer than any of its country is refused, and
 * leaving the input with a number its country has none like marks it invalid
 * (`onInvalidChange`). `name` submits the E.164 in a hidden input.
 *
 * Its primitive (phone-input.primitive.ts, `phoneInput`) does all of it without React, and is what
 * a controller (`createPhoneInputController`) and an agent call: `setValue`, `setCountry`.
 *
 * ```tsx
 * <Field>
 *   <FieldLabel>Phone</FieldLabel>
 *   <PhoneInput value={phone} onValueChange={setPhone} defaultCountry="MD" />
 * </Field>
 * ```
 *
 * The countries are named in the locale's language (`Intl.DisplayNames`): `locale`, the
 * LocaleProvider's, or the page's. Its
 * own texts are English, each a prop: the country button's name, the search, the empty list
 * and the two headings.
 */
export function PhoneInput({
  value,
  defaultValue,
  onValueChange,
  defaultCountry,
  countries: allowed,
  suggested,
  locale,
  onInvalidChange,
  controller,
  variant,
  tone,
  size,
  layout,
  className,
  name,
  form,
  disabled,
  placeholder,
  countryLabel = (country) => (country ? `Country: ${country}` : 'Country'),
  searchLabel = 'Search countries',
  emptyText = 'No countries found.',
  suggestedLabel = 'Suggested',
  allLabel = 'All countries',
  ...props
}: PhoneInputProps) {
  const handle = usePrimitive(phoneInput, {
    value,
    defaultValue,
    onValueChange,
    defaultCountry,
    countries: allowed,
    onInvalidChange,
    controller,
  });
  const names = useLocale(locale);
  const allowedKey = allowed?.join(',');
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  // The list, by name in the page's language. Keyed by the list's codes, not the array: a list
  // written inline isn't read again on every render.
  const countries = useMemo(
    () => phoneCountries(names, allowedKey?.split(',')),
    [names, allowedKey],
  );

  const fallback = countries.find((country) => country.code === countryCode(defaultCountry))?.code;
  const top = [fallback, ...(suggested ?? []).map(countryCode)]
    .filter((code, index, all) => code !== undefined && all.indexOf(code) === index)
    .map((code) => countries.find((country) => country.code === code))
    .filter((country) => country !== undefined);

  const rest = top.length > 0 ? countries.filter((country) => !top.includes(country)) : countries;
  const items =
    top.length > 0
      ? [
          { type: 'group' as const, label: suggestedLabel, items: top.map(asData) },
          { type: 'group' as const, label: allLabel, items: rest.map(asData) },
        ]
      : countries.map(asData);

  const parts = (state: { country: string | undefined; value: string }) => {
    const chosen = countries.find((country) => country.code === state.country);

    return (
      <>
        {/*
          The country's own field: the Field the input is in takes the input alone, its label
          pointing at the number and its errors describing it; the button keeps its own name.
        */}
        <HeadlessField render={withSlot('phone-input-country-field', 'div', undefined)}>
          <Select<string>
            items={items}
            value={state.country ?? null}
            onValueChange={(code: string | null) => {
              if (code && handle.api.setCountry(code, { reason: 'item-press' })) {
                inputRef.current?.focus();
              }
            }}
            disabled={disabled}
          >
            <HeadlessSelect.SelectTrigger
              aria-labelledby={`${id}-country-name`}
              // ui-sdk's slot is `select-trigger`, SelectTrigger's too: ours (sdk/with-slot.ts).
              render={withSlot('phone-input-country', 'button', undefined)}
            >
              <span id={`${id}-country-name`} data-slot="phone-input-country-name">
                {countryLabel(chosen?.name)}
              </span>
              {chosen ? (
                <Flag code={chosen.code} />
              ) : (
                <span data-slot="phone-input-globe-icon" aria-hidden />
              )}
              <span data-slot="phone-input-dial">{chosen?.dial}</span>
              <span data-slot="phone-input-chevron-icon" aria-hidden />
            </HeadlessSelect.SelectTrigger>
            <SelectContent align="start">
              <SelectInput aria-label={searchLabel} placeholder={searchLabel} />
              <SelectEmpty>{emptyText}</SelectEmpty>
              <SelectList>
                {top.length > 0 ? (
                  <>
                    <SelectGroup>
                      <SelectGroupLabel>{suggestedLabel}</SelectGroupLabel>
                      {top.map(renderItem)}
                    </SelectGroup>
                    <SelectGroup>
                      <SelectGroupLabel>{allLabel}</SelectGroupLabel>
                      {rest.map(renderItem)}
                    </SelectGroup>
                  </>
                ) : (
                  countries.map(renderItem)
                )}
              </SelectList>
            </SelectContent>
          </Select>
        </HeadlessField>
        <PhoneInputNumber
          {...props}
          ref={inputRef}
          disabled={disabled}
          placeholder={placeholder ?? examplePhone(chosen?.code)}
        />
        {name ? <input type="hidden" name={name} form={form} value={state.value} /> : null}
      </>
    );
  };

  return usePart(
    handle,
    'root',
    {},
    {
      // ui-sdk's input group, under a slot of its own: a field's sizes, not
      // InputGroup's.
      render: (
        <HeadlessInputGroup
          render={withSlot('phone-input', 'div', undefined)}
          {...withLook({ variant, tone, size, layout })}
          {...(className !== undefined && { className })}
        />
      ),
      children: (state: { country: string | undefined; value: string }) => parts(state),
    },
    'div',
  );
}
