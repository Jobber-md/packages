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
 * (`/min`, about 19 KB gzipped): a number grouped as its country writes it while it is typed,
 * the country read off a typed or pasted `+…`, and the E.164 the form keeps. phone-input.tsx
 * renders it.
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
