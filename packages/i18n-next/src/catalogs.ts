/*
 * Where `@jobber-space/i18n-next/server` finds the app's catalog, every locale's, when the app's
 * request config gives no translator of its own: `withI18n` aliases
 * `@jobber-space/i18n-next/catalogs` to the app's `.i18n/catalogs/index.mjs`, which the compiler
 * writes. This module stands in only where nothing does (outside the app's build) and says so,
 * as the translator reads a locale's catalog.
 */
const catalogs: Record<string, object> = new Proxy(
  {},
  {
    get(): never {
      throw new Error(
        "@jobber-space/i18n-next: no catalogs. The app's next.config.ts aliases '@jobber-space/i18n-next/catalogs' to its .i18n/catalogs/index.mjs (withI18n does).",
      );
    },
  },
);

export default catalogs;
