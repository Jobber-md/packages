import type { CreateTranslator } from '@jobber-space/i18n/translator';

import type { Locale } from './locales-of-app.js';

/** The zones dates are formatted in. */
export interface RequestTimeZone {
  /**
   * The fallback zone, a constant: the static shells' and `useConfigFormatter()`'s, and the
   * zone wherever `perRequest` gives none. Never the process's zone (UTC in most containers),
   * nor the browser's.
   */
  fallback: string;
  /**
   * The zone of this request (a reader may read its host, its user's settings): `getFormatter()`
   * and `getTimeZone()` take it, and the root layout passes the same reader's promise to
   * `LocaleProvider` (`requestTimeZone`) for `useFormatter()`. Without it, dates are in
   * `fallback`.
   */
  perRequest?: () => Promise<string>;
}

/** An app's i18n for its server code: what `@jobber-space/i18n-next/server` reads. */
export interface RequestConfig {
  /**
   * The request's locale: by default `locale` from next/root-params, the root param of
   * app/[locale], which the package requires. A Server Action can't read it (next/root-params
   * throws there): `actionLocale` stands in then.
   */
  locale?: () => Promise<string>;
  /**
   * The locale where `locale` can't be read, a Server Action: by default the one the app's proxy
   * put on the request (`x-locale`, `localeHeader` of ./routing), so `getTranslations()` works in
   * actions too. Nothing (`null`) lets `locale`'s error go on.
   */
  actionLocale?: () => Promise<string | null>;
  timeZone: RequestTimeZone;
  /**
   * The app's translator over its own catalog: the engine holds no texts, so `getTranslations()`
   * takes them here. By default `translatorFor` of `@jobber-space/i18n/translator` over the app's
   * `.i18n/catalogs/`, every locale's, which `withI18n` gives the package; an app gives its own
   * only to translate otherwise.
   */
  translator?: CreateTranslator<Locale>;
}

/**
 * An app's `src/i18n/request.ts`, its default export. The app's next.config.ts aliases
 * `@jobber-space/i18n-next/request-config` to that file (`turbopack.resolveAlias`), so `@jobber-space/i18n-next/server`
 * reads the app's own locale and zones.
 */
export function defineRequestConfig(config: RequestConfig): RequestConfig {
  return config;
}
