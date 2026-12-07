import { useEffect, useMemo, useState } from 'react';

import { createFormatter } from '@jobber-space/i18n/formatter';
import type { Formatter } from '@jobber-space/i18n/formatter';

import { clientTranslator } from './client-translator.js';
import type { ClientTranslator } from './client-translator.js';
import { useLocaleContext } from './locale-context.js';
import type { Locale } from './locales-of-app.js';
import { useRequestTimeZone } from './time-zone-context.js';

/*
 * The locale, the formats, `now` and the translator of client components, under the root
 * layout's LocaleProvider (over React and `Intl`, no other library). A shared component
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
 * request, the fallback zone, at once.
 */
export function useFormatter(): Formatter {
  const { locale, timeZone } = useLocaleContext();
  const requestTimeZone = useRequestTimeZone();

  return useMemo(
    () => createFormatter({ locale, timeZone: requestTimeZone ?? timeZone }),
    [locale, timeZone, requestTimeZone],
  );
}

/**
 * The formatter without waiting for the request's zone: its dates are in the fallback zone. Only
 * for what has no date or time (a language's name, a number) and has to be in the static
 * shell; anything with a date takes `useFormatter()`.
 */
export function useConfigFormatter(): Formatter {
  const { locale, timeZone } = useLocaleContext();

  return useMemo(() => createFormatter({ locale, timeZone }), [locale, timeZone]);
}

/** `const t = useTranslations()` in a component: the page's locale, the same translator every render. */
export function useTranslations(): ClientTranslator {
  return clientTranslator(useLocale());
}
