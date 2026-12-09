// The app's own file, by the alias of its next.config.ts (./locales-config.ts).
import config from '@jobber-space/i18n-next/locales-config';
// The pseudo-locale in `next dev`, by the module withI18n writes for it (./pseudo-locale.ts).
import pseudoLocale from '@jobber-space/i18n-next/pseudo-locale';

import { defaultLocaleCookieMaxAge } from './locale-names.js';
import type { Locale, LocalePrefix } from './locales.js';

/* The app's languages, as every module of the package reads them. */

export type { Locale, LocalePrefix } from './locales.js';

/*
 * The pseudo-locale comes after the app's, as the compiler wrote its texts after theirs, and only
 * outside production: a page in it is for whoever builds the app, never for a visitor.
 */
const pseudo =
  process.env['NODE_ENV'] !== 'production' &&
  pseudoLocale !== undefined &&
  !(config.locales as readonly string[]).includes(pseudoLocale);

export const locales: readonly Locale[] = pseudo
  ? [...config.locales, pseudoLocale as Locale]
  : config.locales;

export const defaultLocale: Locale = config.defaultLocale;

export const localePrefix: LocalePrefix = config.localePrefix ?? 'always';

export const localeCookieMaxAge: number | 'session' =
  config.localeCookieMaxAge ?? defaultLocaleCookieMaxAge;

export const lowercaseLanguageNames: readonly Locale[] = config.lowercaseLanguageNames ?? [];

export function isLocale(value: unknown): value is Locale {
  return (locales as readonly unknown[]).includes(value);
}
