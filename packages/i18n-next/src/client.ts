import { useCallback, useEffect, useMemo, useState } from 'react';

import { languageName } from '@jobber-space/i18n';
// The app's config, by the module withI18n writes for it (./app-config.ts).
import config from '@jobber-space/i18n-next/app-config';
import { createFormatter } from '@jobber-space/i18n/formatter';
import type { Formatter } from '@jobber-space/i18n/formatter';

import { clientTranslator } from './client-translator.js';
import type { ClientTranslator } from './client-translator.js';
import { useLocaleContext } from './locale-context.js';
import type { Locale } from './locales.js';
import { useRequestTimeZone } from './time-zone-context.js';

/*
 * The locale, the formats, `now` and the translator of client components, under the root
 * layout's I18nProvider (over React and `Intl`, no other library). A shared component
 * that a server component renders gets ./client.react-server.ts instead, by the package's
 * `react-server` export condition: the same hooks over the request's values.
 */

export { clientTranslator } from './client-translator.js';
export type { ClientTranslator } from './client-translator.js';
export { LocaleProvider } from './locale-context.js';
export { TimeZoneProvider } from './time-zone-context.js';

/** The page's locale, the root param of app/[locale]. */
export function useLocale(): Locale {
  return useLocaleContext().locale;
}

/**
 * The moment the component first rendered; with `updateInterval` (ms) it moves on at that
 * pace. As use-intl's: the first value is the render's own clock, the server's on the server,
 * the browser's when it hydrates.
 */
export function useNow(options?: { updateInterval?: number }): Date {
  const updateInterval = options?.updateInterval;
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    if (!updateInterval) {
      return;
    }

    const id = setInterval(() => setNow(new Date()), updateInterval);

    return () => clearInterval(id);
  }, [updateInterval]);

  return now;
}

/**
 * The formatter of client components: dates and times in the request's zone, whatever the
 * browser's, as `getFormatter()` on the server. It suspends until that zone arrives, so a
 * component that formats is inside a <Suspense>; one that renders in a static shell and needs
 * no dates (a language's name) takes `useConfigFormatter()`. Where the app reads no zone per
 * request, the app's zone, at once.
 */
export function useFormatter(): Formatter {
  const locale = useLocale();
  const requestTimeZone = useRequestTimeZone();

  return useMemo(
    () => createFormatter({ locale, timeZone: requestTimeZone ?? config.timeZone }),
    [locale, requestTimeZone],
  );
}

/**
 * The formatter without waiting for the request's zone: its dates are in the app's zone. Only
 * for what has no date or time (a language's name, a number) and has to be in the static
 * shell; anything with a date takes `useFormatter()`.
 */
export function useConfigFormatter(): Formatter {
  const locale = useLocale();

  return useMemo(() => createFormatter({ locale, timeZone: config.timeZone }), [locale]);
}

/** `const t = useTranslations()` in a component: the page's locale, the same translator every render. */
export function useTranslations(): ClientTranslator {
  return clientTranslator(useLocale());
}

/**
 * A language's name in the page's language, the same on the server and in every browser:
 * `languageName('ro')` is «румынский» on a Russian page. Mid-sentence as it is; an option or a
 * cell that opens with it goes through `capitalize` of the engine.
 */
export function useLanguageName(): (code: string) => string {
  const locale = useLocale();
  const format = useConfigFormatter();

  return useCallback((code) => languageName(format, code, locale), [format, locale]);
}
