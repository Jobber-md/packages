'use client';

import { Field as SdkField } from '@ui-sdk/react/field';
import * as SdkSelect from '@ui-sdk/react/select';
import { ChevronsUpDownIcon, GlobeIcon } from 'lucide-react';
import { useId, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import type { ClipboardEvent, ComponentProps, FocusEvent } from 'react';

import { Flag } from '#/components/flag/flag.js';
import { InputGroup, InputGroupInput } from '#/components/input-group/input-group.js';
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
import type { Loose } from '#/sdk/loose.js';

import {
  caretAfterDigits,
  countryCode,
  digitsOf,
  examplePhone,
  formatTyped,
  isValidPhone,
  phoneCountries,
  readInternational,
  readValue,
  toE164,
  tooLong,
  withPlus,
} from './phone-input.core.js';
import type { PhoneCountry, PhoneEntry } from './phone-input.core.js';
import { phoneInputStyles } from './phone-input.styles.js';

const styles = phoneInputStyles();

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

/* The page's language once it is interactive, English on the server and while it hydrates. */
const noSubscription = () => () => {};
const pageLanguage = () => document.documentElement.lang || 'en';
const serverLanguage = () => 'en';

type InputProps = Loose<ComponentProps<typeof InputGroupInput>>;

export type PhoneInputProps = Omit<
  InputProps,
  'value' | 'defaultValue' | 'onValueChange' | 'onChange' | 'type' | 'className'
> & {
  /** The number as E.164 (`+37369123456`), `''` while blank. Pass it to control the input. */
  value?: string | undefined;
  /** The number it starts with, when uncontrolled. */
  defaultValue?: string | undefined;
  /** With the E.164 of what is typed, `''` while it is blank or its country still a `+…`. */
  onValueChange?: ((value: string) => void) | undefined;
  /** The country of a blank input (`MD`); the first suggested one too. */
  defaultCountry?: string | undefined;
  /** The countries it offers, and a pasted number may switch to; every one by default. */
  countries?: readonly string[] | undefined;
  /** The countries at the top of the list, after `defaultCountry`: the ones the app sees most. */
  suggested?: readonly string[] | undefined;
  /** The language of the countries' names; the page's `lang` by default. */
  locale?: string | undefined;
  /**
   * When the input is left holding a number its country has none like, and again once it's
   * typed in again: the form may say so. The input is `aria-invalid` meanwhile.
   */
  onInvalidChange?: ((invalid: boolean) => void) | undefined;
  /** Classes of the group around the button and the input. */
  className?: string | undefined;
  /** The country button's name, from the chosen country's: "Country: Moldova" by default. */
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

/**
 * A phone number with its country, on libphonenumber-js: the value is E.164 (`+37369123456`),
 * what shows is the national number grouped as its country writes it (`069 123 456`), with a
 * mobile number of the country as its placeholder. The country is picked from a list with a
 * search (by name, code or calling code), or read off a number typed or pasted with its `+`
 * or `00`; a key that would make the number longer than any of its country is refused, and
 * leaving the input with a number its country has none like marks it invalid
 * (`onInvalidChange`). `name` submits the E.164 in a hidden input.
 *
 * ```tsx
 * <Field>
 *   <FieldLabel>Phone</FieldLabel>
 *   <PhoneInput value={phone} onValueChange={setPhone} defaultCountry="MD" />
 * </Field>
 * ```
 *
 * The countries are named in the page's language (`Intl.DisplayNames`), or in `locale`. Its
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
  className,
  name,
  form,
  disabled,
  placeholder,
  onBlur,
  countryLabel = (country) => (country ? `Country: ${country}` : 'Country'),
  searchLabel = 'Search countries',
  emptyText = 'No countries found.',
  suggestedLabel = 'Suggested',
  allLabel = 'All countries',
  ...props
}: PhoneInputProps) {
  const language = useSyncExternalStore(noSubscription, pageLanguage, serverLanguage);
  const names = locale ?? language;
  const allowedKey = allowed?.join(',');

  // Keyed by the list's codes, not the array: a list written inline isn't read again on
  // every render.
  const countries = useMemo(
    () => phoneCountries(names, allowedKey?.split(',')),
    [names, allowedKey],
  );

  const fallback = countries.find((country) => country.code === countryCode(defaultCountry))?.code;
  const [own, setOwn] = useState(defaultValue ?? '');
  const current = value ?? own;
  const [entry, setEntry] = useState<PhoneEntry>(() => readValue(current, countries, fallback));
  const [synced, setSynced] = useState(current);
  const [invalid, setInvalid] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const id = useId();
  const caret = useRef<number | null>(null);

  // A default country that arrives later (a profile read after the first render) takes a
  // blank input.
  if (!entry.country && fallback && !entry.text) {
    setEntry({ country: fallback, text: '' });
  }

  // A value that didn't come from here (a form's reset, a record loaded) is read afresh.
  if (current !== synced) {
    setSynced(current);
    setEntry(readValue(current, countries, entry.country ?? fallback));
  }

  function report(next: boolean) {
    if (next !== invalid) {
      setInvalid(next);
      onInvalidChange?.(next);
    }
  }

  function commit(next: PhoneEntry) {
    const e164 = toE164(next);

    report(false);
    setEntry(next);
    setSynced(e164);
    setOwn(e164);
    onValueChange?.(e164);
  }

  function change(raw: string) {
    const previous = entry.text;
    let next = withPlus(raw);

    // Deleting only a separator deletes the digit before it instead.
    if (raw.length < previous.length && digitsOf(raw) === digitsOf(previous)) {
      next = withPlus(raw.slice(0, -1));
    }

    // Without a country, digits are a calling code being typed.
    if (!entry.country && next && !next.startsWith('+')) {
      next = `+${next}`;
    }

    if (entry.country && !next.startsWith('+') && tooLong(entry.country, next)) {
      return;
    }

    const read = next.startsWith('+')
      ? readInternational(next, countries, entry.country)
      : { country: entry.country, text: entry.country ? formatTyped(entry.country, next) : next };

    if (!read) {
      return;
    }

    const input = inputRef.current;

    if (input) {
      const end = input.selectionStart ?? raw.length;

      caret.current = end === raw.length ? null : digitsOf(raw.slice(0, end)).length;
    }

    commit(read);
  }

  function paste(event: ClipboardEvent<HTMLInputElement>) {
    const pasted = withPlus(event.clipboardData.getData('text'));

    if (!pasted.startsWith('+')) {
      return;
    }

    event.preventDefault();

    const read = readInternational(pasted, countries, entry.country);

    if (read) {
      commit(read);
    }
  }

  function leave(event: FocusEvent<HTMLInputElement>) {
    onBlur?.(event);
    report(entry.text !== '' && !isValidPhone(toE164(entry)));
  }

  function choose(code: string | null) {
    const country = countries.find((item) => item.code === code)?.code;

    if (!country) {
      return;
    }

    caret.current = null;
    commit({ country, text: formatTyped(country, digitsOf(entry.text)) });
    inputRef.current?.focus();
  }

  // The caret stays after the same digit when the grouping moves the spaces around it.
  useLayoutEffect(() => {
    const input = inputRef.current;

    if (caret.current === null || !input) {
      return;
    }

    const position = caretAfterDigits(entry.text, caret.current);

    input.setSelectionRange(position, position);
    caret.current = null;
  }, [entry.text]);

  const chosen = countries.find((country) => country.code === entry.country);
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

  return (
    <>
      <InputGroup data-slot="phone-input" className={className}>
        {/*
          The country's own field: the Field the input is in takes the input alone, its label
          pointing at the number and its errors describing it; the button keeps its own name.
        */}
        <SdkField className="contents">
          <Select<string>
            items={items}
            value={entry.country ?? null}
            onValueChange={(code: string | null) => choose(code)}
            disabled={disabled}
          >
            <SdkSelect.SelectTrigger
              aria-labelledby={`${id}-country-name`}
              className={styles.country()}
            >
              <span id={`${id}-country-name`} className="sr-only">
                {countryLabel(chosen?.name)}
              </span>
              {chosen ? (
                <Flag code={chosen.code} />
              ) : (
                <GlobeIcon aria-hidden className="size-icon-md" />
              )}
              <span className={styles.dial()}>{chosen?.dial}</span>
              <ChevronsUpDownIcon aria-hidden className={styles.chevron()} />
            </SdkSelect.SelectTrigger>
            <SelectContent align="start" className={styles.content()}>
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
        </SdkField>
        <InputGroupInput
          ref={inputRef}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          value={entry.text}
          placeholder={placeholder ?? examplePhone(entry.country)}
          disabled={disabled}
          {...props}
          {...(invalid && { 'aria-invalid': true })}
          onChange={(event) => change(event.currentTarget.value)}
          onPaste={paste}
          onBlur={leave}
        />
      </InputGroup>
      {name ? <input type="hidden" name={name} form={form} value={toE164(entry)} /> : null}
    </>
  );
}
