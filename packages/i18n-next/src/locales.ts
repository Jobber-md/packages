// The app's config, by the module withI18n writes for it (./app-config.ts).
import config from '@jobber-space/i18n-next/app-config';

/*
 * The app's languages: `locales` of "i18n" in package.json, the default one first, the workspace's
 * root's or the app's own. The package holds none: `withI18n` gives them to its modules, and
 * writes their types into the app's `src/generated/i18n.ts`.
 */

/**
 * Where an app's `src/generated/i18n.ts` puts its types: `locale`, its languages; `routes`, Next's
 * `AppRoutes`; `localeParam`, the root param of the locale. Without it a locale is any string, and
 * so is an href.
 */
// oxlint-disable-next-line typescript/no-empty-object-type -- filled by the app's declaration.
export interface Register {}

/**
 * How an address writes its locale: `always`, every locale's address with its prefix
 * (`/en/orders`, `/ro/orders`); `as-needed`, the default locale's without one (`/orders`,
 * `/ro/orders`), as next-intl's `localePrefix`.
 */
export type LocalePrefix = 'always' | 'as-needed';

/** One of the app's languages. */
export type Locale = Register extends { locale: infer L extends string } ? L : string;

/** Every language of the app, the default one first: a language switch lists them. */
export const locales = config.locales as readonly Locale[];

/** The language of a visitor whose browser asks for none of them. */
export const defaultLocale = config.defaultLocale as Locale;

/** Whether `value` is one of the app's languages. */
export function isLocale(value: unknown): value is Locale {
  return (locales as readonly unknown[]).includes(value);
}
