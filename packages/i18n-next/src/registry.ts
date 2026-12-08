/*
 * The engine's registry, by this package's name: the loader (`@jobber-space/i18n/loader`) imports
 * it from the first of the names it was given that a module's package depends on, and `withI18n`
 * gives it this package's. So a package that depends on this one alone still gets its texts,
 * the same registry as the app's.
 */
export { message, messages, register, registeredText } from '@jobber-space/i18n/registry';
