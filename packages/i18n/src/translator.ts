import { catalogTranslator } from './catalog-translator.js';
import type { CatalogTranslator } from './catalog-translator.js';
import type { MessageValues } from './index.js';
import type { Message } from './m.js';

/*
 * The UI catalog's translator outside React: an API, scripts, a server component. The engine
 * holds no texts: an app makes its translator over its own catalog, every locale's
 * (`.i18n/catalogs/<locale>.json`, `i18n-messages`), so never in client code. ICU as
 * in the browser, compiled with icu-minify. The letters have
 * their own, ./mail-translator.ts.
 */

export interface Translator extends CatalogTranslator<MessageValues> {
  /** A message made by `m()`, with its values. */
  (message: Message): string;
}

/** Translates in `locale`; a text with a date takes the `timeZone`. */
export type CreateTranslator<Locale extends string = string> = (
  locale: Locale,
  options?: { timeZone?: string },
) => Translator;

/**
 * An app's `createTranslator` over its catalog: `translatorFor({ de, fr })`, each the
 * locale's `.i18n/catalogs/<locale>.json`.
 */
export function translatorFor<Locale extends string>(
  catalogs: Record<Locale, object>,
): CreateTranslator<Locale> {
  // The UI catalog's call also takes a message made by m(): the same function, one signature more.
  return catalogTranslator<MessageValues, Locale>(catalogs) as unknown as CreateTranslator<Locale>;
}
