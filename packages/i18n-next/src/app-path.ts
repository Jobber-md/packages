import { defaultLocale, localePrefix } from './locales-of-app.js';
import type { Locale } from './locales-of-app.js';
import { localizedPath as localizedPathIn } from './localized-path.js';
import type { AnyHref } from './localized-path.js';

/*
 * The app's addresses as its links, redirects and router write them: ./localized-path.ts's, with
 * the app's `localePrefix` (`defineLocales`), apart so that the pure module stays testable
 * without the app's languages.
 */

/**
 * An href's address in `locale`, as the app writes it: `/ro/orders`, and `/orders` for the
 * default locale with `localePrefix: 'as-needed'`.
 */
export function localizedPath(args: { href: AnyHref; locale: Locale }): string {
  return localizedPathIn(args, { localePrefix, defaultLocale });
}
