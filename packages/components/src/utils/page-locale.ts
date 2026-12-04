import { useSyncExternalStore } from 'react';

const noSubscription = () => () => {};
const pageLanguage = () => document.documentElement.lang || 'en';
const serverLanguage = () => 'en';

/**
 * The locale a part formats in: the caller's `locale`, else the page's `lang` once the page is
 * interactive, English on the server and while it hydrates, as ui-sdk's own parts do. Read
 * from a store, not a context, so nothing re-renders the page around it after hydration.
 */
export function usePageLocale(locale?: string): string {
  const page = useSyncExternalStore(noSubscription, pageLanguage, serverLanguage);

  return locale ?? page;
}
