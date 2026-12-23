import { use } from 'react';

import { languageName } from '@jobber-space/i18n';
// The app's config, by the module withI18n writes for it (./app-config.ts).
import config from '@jobber-space/i18n-next/app-config';
import { createFormatter } from '@jobber-space/i18n/formatter';
import type { Formatter } from '@jobber-space/i18n/formatter';

import { clientTranslator } from './client-translator.js';
import type { ClientTranslator } from './client-translator.js';
import type { Locale } from './locales.js';
import { getFormatter, getLocale, getNow } from './server.js';

/*
 * `@jobber-space/i18n-next/client` in the server's graph (the package's `react-server` export condition):
 * a shared component without 'use client' that a server component renders (a field's parts,
 * an editor's piece) calls the same hooks, and gets the request's values instead of a
 * context, which a server component can't read. The browser and server-rendered client
 * components get ./client.ts.
 */

export { clientTranslator } from './client-translator.js';
export type { ClientTranslator } from './client-translator.js';
export { LocaleProvider } from './locale-context.js';
export { TimeZoneProvider } from './time-zone-context.js';

export function useLocale(): Locale {
  return use(getLocale());
}

/** The request's instant: a server component has no interval to move it on. */
export function useNow(_options?: { updateInterval?: number }): Date {
  return use(getNow());
}

export function useFormatter(): Formatter {
  return use(getFormatter());
}

export function useConfigFormatter(): Formatter {
  return createFormatter({ locale: useLocale(), timeZone: config.timeZone });
}

export function useTranslations(): ClientTranslator {
  return clientTranslator(useLocale());
}

export function useLanguageName(): (code: string) => string {
  const locale = useLocale();
  const format = useConfigFormatter();

  return (code) => languageName(format, code, locale);
}
