// The app's own file, by the alias of its next.config.ts (./locales-config.ts).
import config from '@jobber-space/i18n-next/locales-config';

import { defaultLocaleCookieMaxAge } from './locale-names.js';
import type { Locale, LocalePrefix } from './locales.js';

/* The app's languages, as every module of the package reads them. */

export type { Locale, LocalePrefix } from './locales.js';

export const locales: readonly Locale[] = config.locales;

export const defaultLocale: Locale = config.defaultLocale;

export const localePrefix: LocalePrefix = config.localePrefix ?? 'always';

export const localeCookieMaxAge: number | 'session' =
  config.localeCookieMaxAge ?? defaultLocaleCookieMaxAge;

export const lowercaseLanguageNames: readonly Locale[] = config.lowercaseLanguageNames ?? [];

export function isLocale(value: unknown): value is Locale {
  return (locales as readonly unknown[]).includes(value);
}
