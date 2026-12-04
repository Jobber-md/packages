// Server code only: a client component that imports it fails the build, instead of bringing
// the translator and the catalogs of every locale into the browser.
import 'server-only';

import { headers } from 'next/headers';
// The root param of app/[locale]. Next writes this module for each app, from node_modules too;
// an app without a `[locale]` root fails its build on this import, as the package requires one.
import { locale as rootLocale } from 'next/root-params';
import { cache } from 'react';

// The app's catalog, every locale's (./catalogs.ts): withI18n aliases this name to its
// .i18n/catalogs/index.mjs.
import catalogs from '@jobber-space/i18n-next/catalogs';
// The app's own src/i18n/request.ts: its next.config.ts aliases this name to it (./request-config.ts).
import config from '@jobber-space/i18n-next/request-config';
import { createFormatter } from '@jobber-space/i18n/formatter';
import type { Formatter } from '@jobber-space/i18n/formatter';
import { translatorFor } from '@jobber-space/i18n/translator';
import type { CreateTranslator, Translator } from '@jobber-space/i18n/translator';

import { localeHeader } from './locale-names.js';
import { defaultLocale, isLocale } from './locales-of-app.js';
import type { Locale } from './locales-of-app.js';

/*
 * The locale, the formats and `now` of server components and server-side helpers
 * (`createFormatter` for a locale and time zone of one's own), from the app's request config
 * Every module takes them from here, so they can change in this package alone.
 */
export { createFormatter } from '@jobber-space/i18n/formatter';

/**
 * The request's locale, the root param of app/[locale]; a `'use cache'` function may read it
 * too. A Server Action can't read the root param: the app's `actionLocale` gives it there.
 */
export const getLocale = cache(async (): Promise<Locale> => {
  const locale = await requestLocale();

  return isLocale(locale) ? locale : defaultLocale;
});

/** The root param, else (a Server Action) what the app's `actionLocale` finds. */
async function requestLocale(): Promise<string> {
  try {
    return await (config.locale ?? rootParamLocale)();
  } catch (error) {
    const passed = await (config.actionLocale ?? headerLocale)();

    if (passed) {
      return passed;
    }

    throw error;
  }
}

/**
 * The root param of app/[locale]. next/root-params has no types of its own until Next writes the
 * app's (.next/types/root-params.d.ts), so the package says what it returns.
 */
const rootParamLocale = rootLocale as () => Promise<string>;

/** The locale the app's proxy put on the request (./routing.ts): a Server Action's. */
async function headerLocale(): Promise<string | null> {
  return (await headers()).get(localeHeader);
}

/**
 * The request's instant, one for the whole render: "2 hours ago" and the query it shows
 * agree. Under Cache Components a dynamic read comes first (`await connection()`), or the
 * prerender stops on it.
 */
export const getNow = cache(async (): Promise<Date> => new Date());

/** The fallback zone: the static shells' and `useConfigFormatter()`'s. */
export const getFallbackTimeZone = cache(async (): Promise<string> => config.timeZone.fallback);

/**
 * The zone the request's dates are in: the app's `perRequest` reader's, else the fallback. A
 * reader may read the request (its host), so call it where the page already depends on it.
 */
export const getTimeZone = cache(async (): Promise<string> => {
  const { perRequest, fallback } = config.timeZone;

  return perRequest ? perRequest() : fallback;
});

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
 * a 'use cache' function may read too; a Server Action passes the locale it has. The server has
 * the app's whole catalog (its request config's `translator`), so a key built as the code runs
 * needs nothing more. A date goes into a text formatted by `getFormatter()`, so the static
 * shells that translate never read the request's zone.
 */
export async function getTranslations(locale?: Locale): Promise<Translator> {
  const value = locale ?? (await getLocale());

  return createTranslator()(isLocale(value) ? value : defaultLocale);
}

let appTranslator: CreateTranslator<Locale> | undefined;

/** The app's translator, else one over its catalog, made once a translation asks for it. */
function createTranslator(): CreateTranslator<Locale> {
  appTranslator ??= config.translator ?? translatorFor(catalogs as Record<Locale, object>);

  return appTranslator;
}
