import compile from 'icu-minify/compile';
import type { CompiledMessage } from 'icu-minify/format';

import { formatCompiled, valuesFor } from './format.js';
import { readMessage } from './m.js';
import type { KeyArgs } from './m.js';

/*
 * A translator over one catalog, for code outside React: the UI's (./translator.ts) and the
 * letters' (./mail-translator.ts). Each locale's catalog is flattened once, each message
 * compiled with icu-minify the first time it is used, and each locale's translator (in a zone) made
 * once, so a caller keeps none of its own.
 */

/*
 * Its functions are properties, not methods: a caller takes one off it (`messageKey(message,
 * t.has)`), and a method's type says it may need its `this` (lint's unbound-method).
 */
export interface CatalogTranslator<Values> {
  /** A key with its values: `t('errors.password-too-short', { min: 8 })`. */
  <K extends keyof Values & string>(key: K, ...values: KeyArgs<Values, K>): string;
  /** Whether the catalog has a text under this key. */
  has: (key: string) => boolean;
  /**
   * A key known only as the code runs (an API code's text, a detail's): its text, or
   * `undefined` when the catalog has none. A key written in the code is checked by `t(key)`.
   */
  find: (key: string, values?: Record<string, unknown>) => string | undefined;
  /**
   * A string that may be a message made by `m()` (a schema's issue, the API's `details`):
   * its text, or the string itself when it isn't one, such as zod's own "Invalid input".
   */
  text: (text: string) => string;
  /**
   * The message as written, ICU and all, for a client that fills it itself (an audit log's
   * entry); `undefined` when the catalog has no such key.
   */
  template: (key: string) => string | undefined;
}

function flatten(node: object, prefix: string, into: Map<string, string>): Map<string, string> {
  for (const [key, value] of Object.entries(node)) {
    if (typeof value === 'string') {
      into.set(prefix + key, value);
    } else if (typeof value === 'object' && value !== null) {
      flatten(value, `${prefix}${key}.`, into);
    }
  }

  return into;
}

/** `createTranslator(locale, { timeZone })` over `catalogs`; a text with a date takes the zone. */
export function catalogTranslator<Values, Locale extends string>(catalogs: Record<Locale, object>) {
  const flatCatalogs = new Map<Locale, Map<string, string>>();
  const compiledMessages = new Map<string, CompiledMessage>();
  const translators = new Map<string, CatalogTranslator<Values>>();

  return function createTranslator(
    locale: Locale,
    options: { timeZone?: string } = {},
  ): CatalogTranslator<Values> {
    const made = `${locale} ${options.timeZone ?? ''}`;
    const known = translators.get(made);

    if (known) {
      return known;
    }

    let catalog = flatCatalogs.get(locale);

    if (!catalog) {
      catalog = flatten(catalogs[locale], '', new Map());
      flatCatalogs.set(locale, catalog);
    }

    const texts = catalog;

    const translate = (key: string, values: Record<string, unknown> = {}): string | undefined => {
      const text = texts.get(key);

      if (text === undefined) {
        return undefined;
      }

      const id = `${locale}:${key}`;
      let message = compiledMessages.get(id);

      if (message === undefined) {
        message = compile(text);
        compiledMessages.set(id, message);
      }

      const complete = valuesFor(key, message, values);

      return complete === undefined
        ? text
        : formatCompiled(message, locale, complete, options.timeZone);
    };

    const call = (keyOrMessage: string, values?: Record<string, unknown>) => {
      const message = readMessage(keyOrMessage);

      return message
        ? (translate(message.key, { ...message.values, ...values }) ?? keyOrMessage)
        : keyOrMessage;
    };

    const methods = {
      has: (key: string) => texts.has(key),
      template: (key: string) => texts.get(key),
      find: (key: string, values?: Record<string, unknown>) => translate(key, values),
      text: (text: string) => {
        const message = readMessage(text);

        return (message && translate(message.key, message.values)) ?? text;
      },
    };

    // The call takes any string at run time; its signature narrows it to the catalog's keys.
    const translator = Object.assign(call, methods) as unknown as CatalogTranslator<Values>;

    translators.set(made, translator);

    return translator;
  };
}
