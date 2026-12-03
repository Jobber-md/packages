/*
 * The formatter of dates, numbers, relative times, lists and names over `Intl`, the same
 * calls and the same output as use-intl's `createFormatter`: each format in
 * the given time zone unless the call names its own, `relativeTime` with use-intl's units and
 * rounding, and a value that can't be formatted written as it is, with the error in the
 * console. No named formats: the apps pass options.
 */

/** A date's or a time's options: `Intl`'s own. */
export type DateTimeFormatOptions = Intl.DateTimeFormatOptions;

/** A number's options: `Intl`'s own. */
export type NumberFormatOptions = Intl.NumberFormatOptions;

/** `relativeTime`'s options: the instant it counts from (else now), a unit of its own, a style. */
export interface RelativeTimeFormatOptions {
  now?: number | Date;
  unit?: Intl.RelativeTimeFormatUnit;
  numberingSystem?: string;
  style?: Intl.RelativeTimeFormatStyle;
}

/** What `useFormatter()`, `getFormatter()` and `createFormatter()` give. */
export interface Formatter {
  dateTime(value: Date | number, options?: DateTimeFormatOptions): string;
  dateTimeRange(start: Date | number, end: Date | number, options?: DateTimeFormatOptions): string;
  number(value: number | bigint, options?: NumberFormatOptions): string;
  relativeTime(
    date: Date | number,
    nowOrOptions?: Date | number | RelativeTimeFormatOptions,
  ): string;
  list(value: Iterable<string>, options?: Intl.ListFormatOptions): string;
  displayName(value: string, options: Intl.DisplayNamesOptions): string;
}

/** The locale, and the zone of every date unless a call names its own. */
export interface FormatterConfig {
  locale: string;
  timeZone: string;
  /** The instant `relativeTime` counts from when the call gives none; else the moment it runs. */
  now?: Date;
}

/*
 * One Intl object per locale and options, for every formatter of the process or the page:
 * building one costs far more than formatting with it, and pages format in loops.
 */
const intlObjects = new Map<string, unknown>();

function intl<T>(kind: string, locale: string, options: object | undefined, make: () => T): T {
  const key = `${kind} ${locale} ${JSON.stringify(options ?? {})}`;
  let value = intlObjects.get(key) as T | undefined;

  if (value === undefined) {
    value = make();
    intlObjects.set(key, value);
  }

  return value;
}

const SECOND = 1;
const MINUTE = SECOND * 60;
const HOUR = MINUTE * 60;
const DAY = HOUR * 24;
const WEEK = DAY * 7;
// use-intl's approximation: a twelfth of a year.
const MONTH = DAY * (365 / 12);
const QUARTER = MONTH * 3;
const YEAR = DAY * 365;

const unitSeconds: Record<Intl.RelativeTimeFormatUnit, number> = {
  second: SECOND,
  seconds: SECOND,
  minute: MINUTE,
  minutes: MINUTE,
  hour: HOUR,
  hours: HOUR,
  day: DAY,
  days: DAY,
  week: WEEK,
  weeks: WEEK,
  month: MONTH,
  months: MONTH,
  quarter: QUARTER,
  quarters: QUARTER,
  year: YEAR,
  years: YEAR,
};

/** The largest unit the difference reaches: under a minute in seconds, under an hour in minutes… */
function relativeUnit(seconds: number): Intl.RelativeTimeFormatUnit {
  const abs = Math.abs(seconds);

  if (abs < MINUTE) {
    return 'second';
  }

  if (abs < HOUR) {
    return 'minute';
  }

  if (abs < DAY) {
    return 'hour';
  }

  if (abs < WEEK) {
    return 'day';
  }

  if (abs < MONTH) {
    return 'week';
  }

  return abs < YEAR ? 'month' : 'year';
}

/** A value Intl refuses (an invalid date, a wrong option) is written as it is, as use-intl does. */
function safely(format: () => string, fallback: () => string): string {
  try {
    return format();
  } catch (error) {
    console.error(error);

    return fallback();
  }
}

export function createFormatter({ locale, timeZone, now }: FormatterConfig): Formatter {
  const inZone = (options?: DateTimeFormatOptions): DateTimeFormatOptions =>
    options?.timeZone ? options : { ...options, timeZone };

  const dateTimeFormat = (options?: DateTimeFormatOptions) => {
    const zoned = inZone(options);

    return intl('dateTime', locale, zoned, () => new Intl.DateTimeFormat(locale, zoned));
  };

  const dateTime = (value: Date | number, options?: DateTimeFormatOptions) =>
    safely(
      () => dateTimeFormat(options).format(value),
      () => String(value),
    );

  return {
    dateTime,
    dateTimeRange: (start, end, options) =>
      safely(
        () => dateTimeFormat(options).formatRange(start, end),
        () => [dateTime(start), dateTime(end)].join(' – '),
      ),
    number: (value, options) =>
      safely(
        () =>
          intl('number', locale, options, () => new Intl.NumberFormat(locale, options)).format(
            value,
          ),
        () => String(value),
      ),
    relativeTime: (date, nowOrOptions) =>
      safely(
        () => {
          const options =
            nowOrOptions instanceof Date || typeof nowOrOptions === 'number'
              ? { now: nowOrOptions }
              : (nowOrOptions ?? {});
          const from = new Date(options.now ?? now ?? Date.now());
          const seconds = (new Date(date).getTime() - from.getTime()) / 1000;
          const unit = options.unit ?? relativeUnit(seconds);
          // `auto` only below a second ("now"): "yesterday" for -1.1 days would be wrong.
          const relativeOptions: Intl.RelativeTimeFormatOptions & { numberingSystem?: string } = {
            ...(options.style && { style: options.style }),
            ...(options.numberingSystem && { numberingSystem: options.numberingSystem }),
            numeric: unit === 'second' ? 'auto' : 'always',
          };

          return intl(
            'relativeTime',
            locale,
            relativeOptions,
            () => new Intl.RelativeTimeFormat(locale, relativeOptions),
          ).format(Math.round(seconds / unitSeconds[unit]), unit);
        },
        () => String(date),
      ),
    list: (value, options) => {
      const items = [...value];

      return safely(
        () =>
          intl('list', locale, options, () => new Intl.ListFormat(locale, options)).format(items),
        () => String(items),
      );
    },
    displayName: (value, options) =>
      safely(
        () =>
          intl('displayName', locale, options, () => new Intl.DisplayNames(locale, options)).of(
            value,
          ) ?? value,
        () => value,
      ),
  };
}
