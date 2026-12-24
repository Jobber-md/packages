import { createChange, createController, definePrimitive } from '@ui-sdk/core';
import type { ChangeDetails, PrimitiveContext } from '@ui-sdk/core';
import type { CountryCode } from 'libphonenumber-js/min';
import {
  AsYouType,
  getCountries,
  getCountryCallingCode,
  getExampleNumber,
  isValidPhoneNumber,
  parsePhoneNumberFromString,
  validatePhoneNumberLength,
} from 'libphonenumber-js/min';
import examples from 'libphonenumber-js/mobile/examples';

/*
 * What PhoneInput does without React, on libphonenumber-js (MIT) and its smallest metadata
 * (`/min`, about 19 KB gzipped): its primitive (phoneInput, below), a number grouped as its
 * country writes it while it is typed, the country read off a typed or pasted `+…`, and the
 * E.164 the form keeps. phone-input.tsx renders it with the kit's select and input group.
 */

export type { CountryCode };

/** A country of the picker: its code, its name in the page's language and its calling code. */
export interface PhoneCountry {
  code: CountryCode;
  name: string;
  dial: string;
}

/** What the input holds: its country and the national number as it shows, or a `+…` typed half. */
export interface PhoneEntry {
  country: CountryCode | undefined;
  text: string;
}

export const digitsOf = (text: string) => text.replaceAll(/\D/g, '');

/** `00` is how a number says "international" without a plus. */
export function withPlus(raw: string) {
  const trimmed = raw.trimStart();

  return trimmed.startsWith('00') ? `+${trimmed.slice(2)}` : trimmed;
}

/** The country's code as libphonenumber knows it, or `undefined`. */
export function countryCode(code: string | undefined): CountryCode | undefined {
  const upper = code?.toUpperCase();

  return getCountries().find((country) => country === upper);
}

/**
 * The picker's countries, by name in `locale`: all of them, or only `allowed` (codes in
 * either case).
 */
export function phoneCountries(locale: string, allowed?: readonly string[]): PhoneCountry[] {
  const names = new Intl.DisplayNames([locale], { type: 'region' });
  const only = allowed?.map((code) => code.toUpperCase());

  return getCountries()
    .filter((code) => !only || only.includes(code))
    .map((code) => ({
      code,
      name: names.of(code) ?? code,
      dial: `+${getCountryCallingCode(code)}`,
    }))
    .toSorted((a, b) => a.name.localeCompare(b.name, locale));
}

/**
 * The national number grouped the way the country writes it. libphonenumber groups a national
 * number only once its trunk prefix (`0`) is typed, so digits typed without it are grouped
 * through the international form, with the calling code cut off.
 */
export function formatTyped(country: CountryCode, text: string): string {
  const digits = digitsOf(text);
  const national = new AsYouType(country).input(text);

  if (national !== digits) {
    return national;
  }

  const dial = `+${getCountryCallingCode(country)}`;
  const international = new AsYouType().input(`${dial}${digits}`);

  return international.startsWith(`${dial} `) ? international.slice(dial.length + 1) : national;
}

/** The E.164 of what is typed: `''` while it's blank or while its country is still a `+…`. */
export function toE164(entry: PhoneEntry): string {
  const digits = digitsOf(entry.text);

  if (!entry.country || !digits || entry.text.startsWith('+')) {
    return '';
  }

  return (
    parsePhoneNumberFromString(digits, entry.country)?.number ??
    `+${getCountryCallingCode(entry.country)}${digits}`
  );
}

/** More digits than any number of the country has: the key that typed them is refused. */
export function tooLong(country: CountryCode, text: string) {
  return validatePhoneNumberLength(digitsOf(text), country) === 'TOO_LONG';
}

/** Whether an E.164 is a number that exists in its country (its length and its prefixes). */
export function isValidPhone(e164: string) {
  return e164 !== '' && isValidPhoneNumber(e164);
}

/** A mobile number of the country as it's written there, for the placeholder. */
export function examplePhone(country: CountryCode | undefined) {
  const number = country ? getExampleNumber(country, examples) : undefined;

  return country && number ? formatTyped(country, number.nationalNumber) : undefined;
}

/**
 * The country a calling code belongs to among `countries`, `current` first: `+1` is the
 * United States and Canada both, and stays the one already chosen.
 */
function countryOfDial(countries: readonly PhoneCountry[], dial: string, current?: CountryCode) {
  return (
    countries.find((country) => country.code === current && country.dial === `+${dial}`)?.code ??
    countries.find((country) => country.dial === `+${dial}`)?.code
  );
}

/** An E.164 from outside (the form's value, a reset) as the input shows it. */
export function readValue(
  value: string,
  countries: readonly PhoneCountry[],
  current: CountryCode | undefined,
): PhoneEntry {
  if (!value) {
    return { country: current, text: '' };
  }

  const parsed = parsePhoneNumberFromString(value);

  const country =
    (parsed && countryOfDial(countries, parsed.countryCallingCode, parsed.country ?? current)) ??
    current;

  return {
    country,
    text: parsed && country ? formatTyped(country, parsed.nationalNumber) : value,
  };
}

/**
 * A number typed or pasted with its calling code: the country follows it, and the input keeps
 * the national number. `null` when the code is none of `countries`.
 */
export function readInternational(
  raw: string,
  countries: readonly PhoneCountry[],
  current: CountryCode | undefined,
): PhoneEntry | null {
  const typed = new AsYouType();
  const text = typed.input(raw);
  const dial = typed.getCallingCode();

  if (!dial) {
    return { country: current, text };
  }

  const country = countryOfDial(countries, dial, typed.getCountry() ?? current);

  if (!country) {
    return null;
  }

  const number = typed.getNumber();

  return {
    country,
    text: formatTyped(
      country,
      number?.isValid() ? number.nationalNumber : digitsOf(raw).slice(dial.length),
    ),
  };
}

/** Where the caret goes in `text` to stand after its `digits`-th digit. */
export function caretAfterDigits(text: string, digits: number) {
  let seen = 0;
  let position = 0;

  while (position < text.length && seen < digits) {
    if (/\d/.test(text[position] ?? '')) {
      seen += 1;
    }

    position += 1;
  }

  return position;
}

/* The countries a number may belong to, by their calling codes: no names, which the list's alone are. */
function callingCountries(allowed: readonly string[] | undefined): PhoneCountry[] {
  const only = allowed?.map((code) => code.toUpperCase());

  return getCountries()
    .filter((code) => !only || only.includes(code))
    .map((code) => ({ code, name: code, dial: `+${getCountryCallingCode(code)}` }));
}

/** What a page or an agent can do with the input: set the number, or the country. */
export interface PhoneInputController {
  /** An E.164 (`'+37369123456'`), or `''` to clear it. */
  setValue: (value: string) => boolean;
  /** A country of the list (`'MD'`): the digits typed stay, grouped as it writes them. */
  setCountry: (code: string) => boolean;
  /** The number as E.164, `''` while blank. */
  getValue: () => string;
  getCountry: () => string | undefined;
}

/** A handle for the input's `controller`: create it once, outside a render. */
export function createPhoneInputController() {
  return createController<PhoneInputController>();
}

/** Why the number changed: typed, pasted, its country picked, or set from code or an agent. */
export type PhoneInputValueReason = 'input' | 'paste' | 'item-press' | 'imperative';

export interface PhoneInputOptions {
  /** The number as E.164, `''` while blank. */
  value?: string | undefined;
  defaultValue?: string | undefined;
  onValueChange?:
    | ((value: string, details: ChangeDetails<PhoneInputValueReason>) => void)
    | undefined;
  /** The country of a blank input (`'MD'`). */
  defaultCountry?: string | undefined;
  /** The countries offered, and a pasted number may switch to; every one by default. */
  countries?: readonly string[] | undefined;
  /**
   * When the input is left holding a number its country has none like, and again once it's typed
   * in again or gets another number from outside.
   */
  onInvalidChange?: ((invalid: boolean) => void) | undefined;
  controller?: PhoneInputController | undefined;
}

function initialState(options: PhoneInputOptions) {
  const countries = callingCountries(options.countries);
  const fallback = countries.find(
    (country) => country.code === countryCode(options.defaultCountry),
  )?.code;
  const value = options.value ?? options.defaultValue ?? '';
  const entry = readValue(value, countries, fallback);

  return {
    value,
    text: entry.text,
    country: entry.country,
    invalid: false,
    /** Where the caret goes after the grouping moved the spaces: after this many digits. */
    caret: null as number | null,
  };
}

type PhoneInputState = ReturnType<typeof initialState>;

function createApi(context: PrimitiveContext<PhoneInputOptions, PhoneInputState, string>) {
  const { store } = context;
  const change = createChange(context);
  const countries = () => callingCountries(context.options().countries);
  const fallback = () =>
    countries().find((country) => country.code === countryCode(context.options().defaultCountry))
      ?.code;
  // The value this input wrote last: another one came from outside (a reset, a record).
  let written = store.get().value;

  const report = (invalid: boolean) => {
    if (invalid !== store.get().invalid) {
      store.set({ invalid });
      context.options().onInvalidChange?.(invalid);
    }
  };

  const commit = (
    entry: PhoneEntry,
    details: { reason: PhoneInputValueReason; event?: Event },
    caret: number | null = null,
  ) => {
    const e164 = toE164(entry);

    report(false);
    written = e164;
    store.set({ text: entry.text, country: entry.country, caret });
    change('value', e164, details);
  };

  // A value from outside is read afresh, and the refusal of the number before it goes; a default
  // country that came late takes a blank input.
  context.onDestroy(
    store.subscribe(() => {
      const state = store.get();

      if (state.value !== written) {
        written = state.value;
        const entry = readValue(state.value, countries(), state.country ?? fallback());

        store.set({ text: entry.text, country: entry.country });
        report(false);
      }
    }),
  );

  context.onOptions(() => {
    const state = store.get();
    const late = fallback();

    if (!state.country && !state.text && late) {
      store.set({ country: late });
    }
  });

  return {
    setValue: (value: string) => {
      commit(readValue(value, countries(), store.get().country ?? fallback()), {
        reason: 'imperative',
      });

      return true;
    },
    setCountry: (code: string, details?: { reason: PhoneInputValueReason; event?: Event }) => {
      const country = countries().find((item) => item.code === code.toUpperCase())?.code;

      if (!country) {
        return false;
      }

      commit(
        { country, text: formatTyped(country, digitsOf(store.get().text)) },
        details ?? { reason: 'imperative' },
      );

      return true;
    },
    getValue: () => store.get().value,
    getCountry: () => store.get().country as string | undefined,
    /** What was typed: grouped as its country writes it, the caret kept after its digit. */
    typed(raw: string, caretAt: number | null, event?: Event) {
      const { text: previous, country } = store.get();
      let next = withPlus(raw);

      // Deleting only a separator deletes the digit before it instead.
      if (raw.length < previous.length && digitsOf(raw) === digitsOf(previous)) {
        next = withPlus(raw.slice(0, -1));
      }

      // Without a country, digits are a calling code being typed.
      if (!country && next && !next.startsWith('+')) {
        next = `+${next}`;
      }

      // More digits than any number of the country has: the key is refused, the text stays.
      if (country && !next.startsWith('+') && tooLong(country, next)) {
        store.set({
          text: previous,
          caret: caretAt === null ? null : digitsOf(previous.slice(0, caretAt)).length,
        });

        return;
      }

      const read = next.startsWith('+')
        ? readInternational(next, countries(), country)
        : { country, text: country ? formatTyped(country, next) : next };

      if (!read) {
        store.set({ text: previous });

        return;
      }

      const caret =
        caretAt === null || caretAt === raw.length ? null : digitsOf(raw.slice(0, caretAt)).length;

      commit(read, { reason: 'input', ...(event && { event }) }, caret);
    },
    /** A pasted `+…` or `00…`: the country follows it. False when it's a national number, which types in as usual. */
    pasted(text: string, event?: Event) {
      const pasted = withPlus(text);

      if (!pasted.startsWith('+')) {
        return false;
      }

      const read = readInternational(pasted, countries(), store.get().country);

      if (read) {
        commit(read, { reason: 'paste', ...(event && { event }) });
      }

      return true;
    },
    /** Left with a number its country has none like: invalid until it's typed in again. */
    left() {
      const state = store.get();

      report(
        state.text !== '' && !isValidPhone(toE164({ country: state.country, text: state.text })),
      );
    },
  };
}

/**
 * A phone number with its country, without React: what is typed is grouped as its country
 * writes it and kept as E.164, a pasted `+…` switches the country, a key that would make the
 * number too long is refused, and leaving it with a number its country has none like marks it
 * invalid. Its api is what a controller (`createPhoneInputController`) and an agent call:
 * `setValue`, `setCountry`. phone-input.tsx renders its input in the kit's input group, beside
 * a select of the countries.
 */
export const phoneInput = definePrimitive({
  name: 'phone-input',
  options: {
    value: 'string',
    defaultValue: 'string',
    onValueChange: 'callback',
    defaultCountry: 'string',
    countries: 'list',
    onInvalidChange: 'callback',
    controller: 'value',
  },
  controlled: ['value'],
  state: initialState,
  sync: (options: PhoneInputOptions) =>
    options.value === undefined ? {} : { value: options.value },
  api: createApi,
  agent: { actions: ['setValue', 'setCountry'] },
  slots: (slot) => ({
    root: slot<object, { country: string | undefined; invalid: boolean; value: string }>({
      state: (state) => ({ country: state.country, invalid: state.invalid, value: state.value }),
    }),
    input: slot({
      attrs: (state) => ({
        type: 'tel',
        inputmode: 'tel',
        autocomplete: 'tel',
        value: state.text,
        'aria-invalid': state.invalid ? 'true' : undefined,
      }),
      on: {
        input: (event, { api }) => {
          const input = event.target as HTMLInputElement;

          api.typed(input.value, input.selectionStart, event);
        },
        paste: (event, { api }) => {
          const text = (event as ClipboardEvent).clipboardData?.getData('text') ?? '';

          if (api.pasted(text, event)) {
            event.preventDefault();
          }
        },
        blur: (_event, { api }) => api.left(),
      },
      // The caret goes back after the same digit once the grouping moved the spaces.
      bind: (el, { store }) =>
        store.subscribe(() => {
          const { caret, text } = store.get();

          if (caret !== null) {
            const position = caretAfterDigits(text, caret);

            (el as HTMLInputElement).setSelectionRange(position, position);
            store.set({ caret: null });
          }
        }),
    }),
  }),
});
