import format from 'icu-minify/format';
import type { CompiledMessage, FormatOptions } from 'icu-minify/format';

/*
 * Formatting a compiled message with icu-minify's runtime (about 1 KB): the same in the
 * browser (./page-translator.ts) and on the server (./catalog-translator.ts). No ICU
 * parser here: the messages come compiled (scripts/compile-messages.mjs, or the server's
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
 * scripts/compile-messages.mjs refuses any other style name.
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
  return format(message, locale, values as never, {
    formats: namedStyles,
    formatters,
    ...(timeZone !== undefined && { timeZone }),
  });
}
