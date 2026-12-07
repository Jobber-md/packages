import { formatCompiled, formatParts, valuesFor } from './format.js';
import type { MessageValues } from './index.js';
import { readMessage } from './m.js';
import type { KeyArgs, Message, MessageKey } from './m.js';
import { registeredText } from './registry.js';

/*
 * The translator over the page's texts: those the modules loader.cjs rewrites register for
 * each key the code names, so only the
 * page's texts reach the browser. No React here: a project's hook wraps it as
 * the client components' `useTranslations()` and adds a text with tags as React nodes, over
 * `textParts`.
 */

/* Its functions are properties, not methods, as CatalogTranslator's: a caller takes one off it. */
export interface PageTranslator {
  /** A key written out, with exactly its values; a key built as the code runs, with any. */
  <K extends MessageKey>(key: K, ...values: KeyArgs<MessageValues, K>): string;
  /** A message made by `m()`, with its values. */
  (message: Message): string;
  /** Whether the page has the text: a key its code names, or one of a group it names. */
  has: (key: string) => boolean;
  /** A key built as the code runs: its text, or `undefined` when the page doesn't have it. */
  find: (key: string, values?: Record<string, unknown>) => string | undefined;
  /** A string that may be a message made by `m()`: its text, else the string as it is. */
  text: (text: string) => string;
}

const reported = new Set<string>();

/** A key the page doesn't have shows as the key, as next-intl's MISSING_MESSAGE did. */
function missing(key: string): string {
  if (process.env['NODE_ENV'] !== 'production' && !reported.has(key)) {
    reported.add(key);
    console.error(
      `i18n: no text for "${key}" on this page. Name the key as a literal (or its group: \`${key.split('.').slice(0, -1).join('.')}.\${…}\`) so loader.cjs brings it.`,
    );
  }

  return key;
}

/** The page's texts in a project's locales. */
export interface PageTexts<Locale extends string> {
  /** The page's translator in `locale`, the same object for every call. */
  translator(locale: Locale): PageTranslator;
  /**
   * A text with tags in `locale`, as its parts: each tag's function called with its chunks,
   * the rest strings; the key itself when the page doesn't have it. One part comes alone,
   * more as an array (icu-minify's `format`). A project's hook makes them React nodes.
   */
  textParts(locale: Locale, key: string, values: Record<string, unknown>): unknown;
}

/** The page's texts in `locales`, in the order `i18n-messages` wrote them (`locales` of its settings). */
export function pageTexts<Locale extends string>(locales: readonly Locale[]): PageTexts<Locale> {
  const translators = new Map<Locale, PageTranslator>();

  return {
    translator(locale) {
      let t = translators.get(locale);

      if (!t) {
        t = translatorAt(locale, locales.indexOf(locale));
        translators.set(locale, t);
      }

      return t;
    },
    textParts(locale, key, values) {
      const compiled = registeredText(key, locales.indexOf(locale));

      if (compiled === undefined) {
        return missing(key);
      }

      const complete = valuesFor(key, compiled, values);

      // The page has its texts compiled, not as written: the key, as for a text it lacks.
      return complete === undefined ? key : formatParts(compiled, locale, complete);
    },
  };
}

function translatorAt(locale: string, index: number): PageTranslator {
  const text = (key: string) => registeredText(key, index);

  const find = (key: string, values?: Record<string, unknown>) => {
    const compiled = text(key);

    if (compiled === undefined) {
      return undefined;
    }

    const complete = valuesFor(key, compiled, values ?? {});

    // The page has its texts compiled, not as written: the key, as for a text it lacks.
    return complete === undefined ? key : formatCompiled(compiled, locale, complete);
  };

  const call = (keyOrMessage: string, values?: Record<string, unknown>) => {
    const message = readMessage(keyOrMessage);

    if (!message) {
      return keyOrMessage;
    }

    return find(message.key, { ...message.values, ...values }) ?? missing(message.key);
  };

  const methods = {
    has: (key: string) => text(key) !== undefined,
    find,
    text: (value: string) => {
      const message = readMessage(value);

      return (message && find(message.key, message.values)) ?? value;
    },
  };

  // The call takes any string at run time; its signature narrows it to the catalog's keys.
  return Object.assign(call, methods) as unknown as PageTranslator;
}
