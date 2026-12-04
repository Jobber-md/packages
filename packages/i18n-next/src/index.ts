/*
 * The engine, by this package's name. A package of the app that depends on this one alone names
 * the engine's values (`m`, `codeKey`) here, and `i18n-messages` adds the types of its keys here
 * (`declare module '@jobber-space/i18n-next'`), as the engine's own name doesn't resolve in it.
 * `export *` and nothing less: TypeScript merges a `declare module` into the engine's interfaces
 * only through it.
 */
export * from '@jobber-space/i18n';
