'use client';

import { createContext, createElement, use, useEffect } from 'react';
import type { ReactNode } from 'react';

import { clientTranslator } from './client-translator.js';
import type { Locale } from './locales-of-app.js';
import { addMessageResolver } from './message-resolvers.js';
import { TimeZoneProvider } from './time-zone-context.js';

/*
 * The page's locale and the fallback zone for client components, from the root layout's
 * LocaleProvider. Both are constants of the `[locale]` tree, known to the static shell, so the
 * value never changes after hydration. The request's zone is a promise of its own
 * (./time-zone-context.ts): the static shell can't know it.
 */

interface LocaleContextValue {
  locale: Locale;
  timeZone: string;
  /** How many LocaleProviders are above this one: 0 for the root layout's. */
  depth: number;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

/**
 * The root layout's provider of the locale and the zones (for the formatter, the translator
 * and navigation). `timeZone` is the fallback zone, a constant: the static shell's dates and
 * `useConfigFormatter()`'s. `requestTimeZone`, where the app reads a zone per request, is that
 * zone as a promise nothing waits for, which `useFormatter()` reads.
 */
export function LocaleProvider({
  locale,
  timeZone,
  requestTimeZone,
  children,
}: {
  locale: Locale;
  timeZone: string;
  requestTimeZone?: Promise<string>;
  children: ReactNode;
}): ReactNode {
  const depth = (use(LocaleContext)?.depth ?? -1) + 1;

  // A schema's message checked in this page is its text in the page's language. In an effect,
  // not in render: the server renders every request's page in one process, and checks run on
  // the visitor's input, after hydration. A nested provider's unmount gives the way back to the
  // one above it (./message-resolvers.ts).
  useEffect(() => {
    const t = clientTranslator(locale);

    return addMessageResolver(depth, (descriptor) => t.text(descriptor));
  }, [locale, depth]);

  return createElement(
    LocaleContext,
    { value: { locale, timeZone, depth } },
    requestTimeZone
      ? createElement(TimeZoneProvider, { timeZone: requestTimeZone, children })
      : children,
  );
}

/** The provider's value; outside it an error, as next-intl's was: a page is always under it. */
export function useLocaleContext(): LocaleContextValue {
  const value = use(LocaleContext);

  if (!value) {
    throw new Error(
      '@jobber-space/i18n-next: no LocaleProvider above this component. The root layout of app/[locale] renders it.',
    );
  }

  return value;
}
