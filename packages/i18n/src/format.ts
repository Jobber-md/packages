import format from 'icu-minify/format';
import type { CompiledMessage, FormatOptions } from 'icu-minify/format';

/*
 * Formatting a compiled message with icu-minify's runtime (about 1 KB): the same in the
 * browser (./page-translator.ts) and on the server (./catalog-translator.ts). No ICU
 * parser here: the messages come compiled (scripts/compiler.mjs, or the server's
 * translator on first use).
 */

const formatterCache = new Map<string, unknown>();

function cached<T>(kind: string, args: unknown[], make: () => T): T {
  const id = kind + JSON.stringify(args);

  if (!formatterCache.has(id)) {
    formatterCache.set(id, make());
  }

  return formatterCache.get(id) as T;
}

/**
 * The named styles of `{at, date, long}`, `{at, time, short}`, `{n, number, percent}`: those
 * of intl-messageformat (`IntlMessageFormat.formats`), which next-intl formats with, so a
 * text comes out the same in the browser and here. icu-minify knows none of its own, and
 * its production build formats a style it doesn't find as the default, without a word:
 * scripts/compiler.mjs refuses any other style name.
 */
export const namedStyles = {
  number: {
    integer: { maximumFractionDigits: 0 },
    currency: { style: 'currency' },
    percent: { style: 'percent' },
  },
  date: {
    short: { month: 'numeric', day: 'numeric', year: '2-digit' },
    medium: { month: 'short', day: 'numeric', year: 'numeric' },
    long: { month: 'long', day: 'numeric', year: 'numeric' },
    full: { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' },
  },
  time: {
    short: { hour: 'numeric', minute: 'numeric' },
    medium: { hour: 'numeric', minute: 'numeric', second: 'numeric' },
    long: { hour: 'numeric', minute: 'numeric', second: 'numeric', timeZoneName: 'short' },
    full: { hour: 'numeric', minute: 'numeric', second: 'numeric', timeZoneName: 'short' },
  },
} satisfies FormatOptions['formats'];

const formatters: FormatOptions['formatters'] = {
  getDateTimeFormat: (...args) => cached('date', args, () => new Intl.DateTimeFormat(...args)),
  getNumberFormat: (...args) => cached('number', args, () => new Intl.NumberFormat(...args)),
  getPluralRules: (...args) => cached('plural', args, () => new Intl.PluralRules(...args)),
};

/** How a compiled message takes each of its values: `plain` (`{name}`), or `typed` (a plural, a date, a tag…). */
const argumentsCache = new WeakMap<object, Map<string, 'plain' | 'typed'>>();

function argumentsOf(message: CompiledMessage): Map<string, 'plain' | 'typed'> {
  if (typeof message === 'string') {
    return new Map();
  }

  let found = argumentsCache.get(message);

  if (found) {
    return found;
  }

  const args = new Map<string, 'plain' | 'typed'>();

  const walk = (branch: unknown): void => {
    if (!Array.isArray(branch)) {
      return;
    }

    for (const node of branch as unknown[]) {
      if (!Array.isArray(node)) {
        continue;
      }

      const [name, type, ...rest] = node as [string, unknown, ...unknown[]];

      if (type === undefined) {
        args.set(name, args.get(name) ?? 'plain');
      } else if (typeof type !== 'number' || type === 0) {
        // A tag, ["b", …chunks]: its chunks may hold arguments too.
        args.set(name, 'typed');
        walk([type, ...rest]);
      } else {
        args.set(name, 'typed');

        // A select's or a plural's cases; a number's or a date's style is no branch.
        if ((type === 1 || type === 2 || type === 3) && typeof rest[0] === 'object') {
          for (const value of Object.values(rest[0] as object)) {
            walk(typeof value === 'string' ? [] : Array.isArray(value) ? value : [value]);
          }
        }
      }
    }
  };

  walk(message);
  found = args;
  argumentsCache.set(message, found);

  return found;
}

const reportedKeys = new Set<string>();

/**
 * The values to format a message with when some it names are missing (or `undefined`):
 * icu-minify's development build throws without the key, its production build writes
 * "undefined" without a word. Outside production an error naming the key and the values; in
 * production one console.error per key, and the message as written where the values lack:
 * a plain `{name}` stays `{name}`. `undefined` where that can't be done (a plural, a date, a
 * tag without its value): the caller then writes the whole message as written.
 */
export function valuesFor(
  key: string,
  message: CompiledMessage,
  values: Record<string, unknown>,
): Record<string, unknown> | undefined {
  const lacking = [...argumentsOf(message)].filter(([name]) => values[name] === undefined);

  if (lacking.length === 0) {
    return values;
  }

  const names = lacking.map(([name]) => name).join(', ');

  if (process.env['NODE_ENV'] !== 'production') {
    throw new Error(`i18n: "${key}" lacks a value for ${names}.`);
  }

  if (!reportedKeys.has(key)) {
    reportedKeys.add(key);
    console.error(`i18n: "${key}" lacks a value for ${names}; it is written as it is.`);
  }

  if (lacking.some(([, use]) => use === 'typed')) {
    return undefined;
  }

  return { ...values, ...Object.fromEntries(lacking.map(([name]) => [name, `{${name}}`])) };
}

/**
 * The values as icu-minify takes them. A list (`readonly string[]`) is written in the message's
 * locale, `ru, en и ro`: icu-minify would join it with commas. A boolean in a plain argument is
 * an error in every build (icu-minify's development build throws, its production one writes
 * "true"): no language reads "true" in a sentence, and a select says it in the reader's,
 * `{active, select, true {…} other {…}}`, which takes a boolean as it is. A bigint is written
 * by icu-minify itself, `String(value)`, the same as a number's digits without grouping.
 */
function valuesOf(
  message: CompiledMessage,
  locale: string,
  values: Record<string, unknown>,
): Record<string, unknown> {
  let result = values;

  for (const [name, value] of Object.entries(values)) {
    if (Array.isArray(value)) {
      const list = cached(
        'list',
        [locale],
        () => new Intl.ListFormat(locale, { type: 'conjunction' }),
      );

      result = { ...result, [name]: list.format(value.map(String)) };
    } else if (typeof value === 'boolean' && argumentsOf(message).get(name) === 'plain') {
      throw new TypeError(
        `i18n: {${name}} is a boolean, which no language reads as it is: write it with a select, {${name}, select, true {…} other {…}}.`,
      );
    }
  }

  return result;
}

/** A compiled message's text in `locale`; tags give what their functions return, joined. */
export function formatCompiled(
  message: CompiledMessage,
  locale: string,
  values: Record<string, unknown> = {},
  timeZone?: string,
): string {
  const result = formatParts(message, locale, values, timeZone);

  return Array.isArray(result) ? result.join('') : String(result);
}

/** The same, with what tags return kept as they are: elements for rich text. */
export function formatParts(
  message: CompiledMessage,
  locale: string,
  values: Record<string, unknown> = {},
  timeZone?: string,
): unknown {
  return format(message, locale, valuesOf(message, locale, values) as never, {
    formats: namedStyles,
    formatters,
    ...(timeZone !== undefined && { timeZone }),
  });
}
