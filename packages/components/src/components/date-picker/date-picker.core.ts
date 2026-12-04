import { datePattern, parseDate } from '@ui-sdk/core/date';

/** Why a typed date isn't taken. */
export type DateTextError = 'incomplete' | 'invalid' | 'before-min' | 'after-max';

export type DateTextReading = { date: string | null } | { error: DateTextError };

export interface DateTextRules {
  /** The `Intl` locale the calendar reads (`en-GB`, `de`, `fr`). */
  language: string;
  min?: string | undefined;
  max?: string | undefined;
  /** Today, `'2026-11-19'`: what a two-digit year is read around. */
  today?: string | undefined;
}

const DIGITS = /\d+/g;
const LETTER = /\p{L}/u;

/**
 * Whether the text holds a whole date: a day, a month and a two- or four-digit year
 * (`21.11.2026`, `21.11.26`, `2026-11-21`, `21112026`, `21 noi 2026`). A date without its
 * year, or with one of one or three digits, is still being typed.
 */
function isWhole(text: string, language: string): boolean {
  const lengths = (text.match(DIGITS) ?? []).map((group) => group.length);
  const [first = 0] = lengths;

  // The month as a word: the day and the year are the digits.
  if (LETTER.test(text)) {
    return lengths.length === 2 && lengths.includes(4);
  }

  // Digits alone: the day, the month and the year written together.
  if (lengths.length === 1) {
    return first === 6 || first === 8;
  }

  if (lengths.length !== 3) {
    return false;
  }

  // ISO puts the year first, whatever the locale.
  const year = lengths[first === 4 ? 0 : datePattern(language).fields.indexOf('year')];

  return year === 2 || year === 4;
}

/**
 * The typed text as a date (`null` for none), or why it isn't one that can be taken.
 *
 * What a typed date is, before ui-sdk takes it on Enter or blur. ui-sdk reads the text
 * itself (the locale's order, any separator, ISO, digits alone, month names), and reads
 * `21.11` or `21.11.2` as a date as well: this year's, or 2002. Here those are half-typed,
 * so the field says so instead of choosing a year nobody typed. The bounds are told apart
 * from a date that doesn't exist, so the message can name them.
 */
export function readDateText(text: string, rules: DateTextRules): DateTextReading {
  const trimmed = text.trim();

  if (trimmed === '') {
    return { date: null };
  }

  const date = parseDate(
    trimmed,
    rules.language,
    rules.today ? { referenceDate: rules.today } : {},
  );

  // Not a date: a day that doesn't exist (`31.02.2026`), or words, are wrong; digits that
  // stop short (`21.1`) are half-typed.
  if (date === undefined) {
    const typing = /\d/.test(trimmed) && !isWhole(trimmed, rules.language);

    return { error: typing ? 'incomplete' : 'invalid' };
  }

  if (!isWhole(trimmed, rules.language)) {
    return { error: 'incomplete' };
  }

  if (rules.min && date < rules.min) {
    return { error: 'before-min' };
  }

  if (rules.max && date > rules.max) {
    return { error: 'after-max' };
  }

  return { date };
}

/** The format to type and an example of it in a locale: `TT.MM.JJJJ`, `31.12.2026` in German. */
export function dateFormatOf(language: string): { placeholder: string; example: string } {
  const { placeholder, example } = datePattern(language);

  return { placeholder, example };
}
