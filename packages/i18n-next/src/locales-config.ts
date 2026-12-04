import type { LocalesConfig } from './locales.js';

/*
 * Where the package finds the app's languages: the app's next.config.ts aliases
 * `@jobber-space/i18n-next/locales-config` to its own file (`defineLocales`, ./locales.ts), for
 * the server, the browser and the proxy alike. This module stands in only where nothing does
 * (outside the app's build) and says so.
 */
const missing = (): never => {
  throw new Error(
    "@jobber-space/i18n-next: no locales. The app's next.config.ts aliases '@jobber-space/i18n-next/locales-config' to its file with defineLocales (turbopack.resolveAlias).",
  );
};

const config: LocalesConfig = {
  get locales(): never {
    return missing();
  },
  get defaultLocale(): never {
    return missing();
  },
};

export default config;
