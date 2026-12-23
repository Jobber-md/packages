// Server code only: a client component that imports it fails the build, instead of bringing
// the translator and the catalogs of every locale into the browser.
import 'server-only';

import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { cache, createElement } from 'react';
import type { ReactNode } from 'react';

// The app's config, by the module withI18n writes for it (./app-config.ts).
import config from '@jobber-space/i18n-next/app-config';
// The app's catalog, every locale's (./catalogs.ts): withI18n aliases this name to its
// .i18n/catalogs/index.mjs.
import catalogs from '@jobber-space/i18n-next/catalogs';
// The app's reader of the request's zone, its src/i18n/request.ts, if it has one (./request.ts).
import { getRequestTimeZone } from '@jobber-space/i18n-next/request';
// The root param of the app's pages, by the module withI18n writes for it (./root-locale.ts).
import rootLocale from '@jobber-space/i18n-next/root-locale';
import { createFormatter } from '@jobber-space/i18n/formatter';
import type { Formatter } from '@jobber-space/i18n/formatter';
import { translatorFor } from '@jobber-space/i18n/translator';
import type { CreateTranslator, Translator } from '@jobber-space/i18n/translator';

import { LocaleProvider } from './locale-context.js';
import { localeHeader } from './locale-names.js';
import { defaultLocale, isLocale, locales } from './locales.js';
import type { Locale } from './locales.js';

/*
 * The locale, the formats and `now` of server components and server-side helpers
 * (`createFormatter` for a locale and time zone of one's own), and what the
 * root layout of app/[locale] needs.
 */
export { createFormatter } from '@jobber-space/i18n/formatter';

/**
 * The request's locale, the root param of app/[locale]; a `'use cache'` function may read it
 * too. A Server Action can't read the root param: there it is the one the app's proxy put on the
 * request (`x-locale`).
 */
export const getLocale = cache(async (): Promise<Locale> => {
  const locale = await requestLocale();

  return isLocale(locale) ? locale : defaultLocale;
});

/** The root param, else (a Server Action) the locale the app's proxy put on the request. */
async function requestLocale(): Promise<string> {
  try {
    return await rootLocale();
  } catch (error) {
    const passed = (await headers()).get(localeHeader);

    if (passed) {
      return passed;
    }

    throw error;
  }
}

/**
 * The locale for the root layout of app/[locale]: a segment that is none of the app's languages
 * (`/robots`, an address the proxy skips) is a 404, where `getLocale()` would read as the default.
 */
export async function requireLocale(): Promise<Locale> {
  const locale = await rootLocale();

  return isLocale(locale) ? locale : notFound();
}

/** The root layout's `generateStaticParams`: `export { generateStaticParams } from` this module. */
export function generateStaticParams(): Record<string, Locale>[] {
  return locales.map((locale) => ({ [config.localeParam]: locale }));
}

/**
 * The root layout's provider: the page's locale and zones for the client components below it
 * (`./client`) and for navigation. The request's zone goes as a promise nothing waits for, so the
 * static shell stays static and only `useFormatter()` suspends on it.
 */
export async function I18nProvider({ children }: { children: ReactNode }): Promise<ReactNode> {
  const requestTimeZone = getRequestTimeZone?.();

  return createElement(LocaleProvider, {
    locale: await getLocale(),
    ...(requestTimeZone && { requestTimeZone }),
    children,
  });
}

/**
 * The request's instant, one for the whole render: "2 hours ago" and the query it shows
 * agree. Under Cache Components a dynamic read comes first (`await connection()`), or the
 * prerender stops on it.
 */
export const getNow = cache(async (): Promise<Date> => new Date());

/**
 * The zone the request's dates are in: the app's `getRequestTimeZone()`, else its `timeZone`. A
 * reader may read the request (its host), so call it where the page already depends on it.
 */
export const getTimeZone = cache(async (): Promise<string> =>
  getRequestTimeZone ? getRequestTimeZone() : config.timeZone,
);

/**
 * The request's formatter: its dates and times are the request zone's wall time (`dateTime`,
 * `dateTimeRange`), whatever the server's zone. An explicit
 * `timeZone` still wins: a day key formatted in `'UTC'` stays that day. Once per request.
 */
export const getFormatter = cache(async (): Promise<Formatter> => {
  const [locale, timeZone] = await Promise.all([getLocale(), getTimeZone()]);

  return createFormatter({ locale, timeZone });
});

/*
 * The translator of server components, generateMetadata and server-side helpers, in the
 * app and in packages it renders: `const t = await getTranslations()`, then
 * `t('nav.pages.home')` with the whole key. The locale is the root param of app/[locale], which
 * a 'use cache' function may read too. The server has the app's whole catalog, so a key built as the code runs
 * needs nothing more. A date goes into a text formatted by `getFormatter()`, so the static
 * shells that translate never read the request's zone.
 */
export async function getTranslations(locale?: Locale): Promise<Translator> {
  const value = locale ?? (await getLocale());

  createTranslator ??= translatorFor(catalogs as Record<Locale, object>);

  return createTranslator(isLocale(value) ? value : defaultLocale);
}

/** The translator over the app's catalog, made once a translation asks for it. */
let createTranslator: CreateTranslator<Locale> | undefined;
