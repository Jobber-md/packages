'use client';

import { createContext, use, useSyncExternalStore } from 'react';
import type { ReactNode } from 'react';

/* The locale of the parts below a LocaleProvider; `null` without one. */
const LocaleContext = createContext<string | null>(null);

export interface LocaleProviderProps {
  /** The locale the parts below format and read dates, numbers and names in (`en-GB`, `de`, `fr`). */
  locale: string;
  children?: ReactNode;
}

/**
 * The locale of the kit's parts below it: the date pickers' format and calendar, the time's
 * clock, a phone number's country names, the numbers of a slider, a meter or a progress bar.
 * Put once in the root layout with the request's locale, so the server renders in it and the
 * browser hydrates the same; a part's own `locale` still wins, and another provider inside
 * gives a part of the page another language (an email's preview).
 *
 * ```tsx
 * // app/[locale]/layout.tsx
 * <html lang={locale}>
 *   <body>
 *     <LocaleProvider locale={locale}>{children}</LocaleProvider>
 *   </body>
 * </html>
 * ```
 *
 * Its value is the request's, the same from the server's render on: one that changed after
 * hydration would make React drop the boundaries still streaming below it, so a page in
 * another language is another request (a `[locale]` segment), not a new value here. Texts
 * stay props, as everywhere in the kit: this is the locale only.
 */
export function LocaleProvider({ locale, children }: LocaleProviderProps) {
  return <LocaleContext value={locale}>{children}</LocaleContext>;
}

const noSubscription = () => () => {};
const pageLanguage = () => document.documentElement.lang || 'en';
const serverLanguage = () => 'en';

/**
 * The locale a part formats in: its own `locale`, else the nearest LocaleProvider's, else the
 * page's `lang` once the page is interactive (English on the server and while it hydrates), as
 * ui-sdk's own parts do without one.
 */
export function useLocale(locale?: string): string {
  const provided = use(LocaleContext);
  // Read from a store, not on every render: the page's `lang` doesn't re-render anything.
  const page = useSyncExternalStore(noSubscription, pageLanguage, serverLanguage);

  return locale ?? provided ?? page;
}
