/*
 * Where `@jobber-space/i18n-next/server` reads the request's locale by default: the root param of
 * the app's pages. `withI18n` aliases `@jobber-space/i18n-next/root-locale` to a module it writes
 * into the app's catalog folder, `export { locale as default } from 'next/root-params'` with the
 * app's param, when it finds that folder (`app/[locale]`, or `localeParam`). Turbopack fails a
 * build that imports a root param the app doesn't have, so the package never names one itself:
 * without the folder, this module stands in and says what to do, while an app that gives its
 * own `locale` to `defineRequestConfig` never calls it.
 */
const rootLocale = async (): Promise<string> => {
  throw new Error(
    "@jobber-space/i18n-next: no root param for the locale. The app's pages are under app/[locale] (or withI18n's `localeParam` names its folder), or its src/i18n/request.ts gives `locale` to defineRequestConfig.",
  );
};

export default rootLocale;
