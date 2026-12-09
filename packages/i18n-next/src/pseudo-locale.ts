/*
 * The app's pseudo-locale in `next dev` (`withI18n(config, { pseudoLocale: true })`): `withI18n`
 * aliases `@jobber-space/i18n-next/pseudo-locale` to a module it writes into the app's catalog
 * folder, `export default 'en-XA'`, as it compiles the catalog with that locale's texts. Elsewhere,
 * a build among them, this module stands in: no pseudo-locale.
 */
const pseudoLocale: string | undefined = undefined;

export default pseudoLocale;
