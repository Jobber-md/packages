import type { LocalePrefix } from './locales.js';

/*
 * What the package's modules know of the app: `withI18n` writes it into the app's `.i18n/config.mjs`
 * from its options and the project's "i18n", and aliases `@jobber-space/i18n-next/app-config` to
 * it, for the server, the browser and the proxy alike. This module stands in only where nothing
 * does (outside the app's build) and says so.
 */

export interface AppConfig {
  /** Every language of the app, the default one first; in `next dev`, the pseudo-locale last. */
  locales: readonly string[];
  defaultLocale: string;
  localePrefix: LocalePrefix;
  localeCookieMaxAge: number | 'session';
  /** The root param that holds the locale, the folder of the app's pages. */
  localeParam: string;
  /** The app's zone: the static shells', and every date's without a zone of the request. */
  timeZone: string;
}

const config = new Proxy({} as AppConfig, {
  get(): never {
    throw new Error(
      "@jobber-space/i18n-next: no config of the app. Its next.config.ts wraps the config in withI18n(config, { timeZone }), and it runs in Next's build.",
    );
  },
});

export default config;
