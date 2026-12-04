/*
 * The app's languages. The package holds none: the app gives them once, in a file its
 * next.config.ts aliases `@jobber-space/i18n-next/locales-config` to, and names their type for
 * TypeScript:
 *
 *   // src/i18n/locales.ts
 *   import { defineLocales } from '@jobber-space/i18n-next/locales';
 *
 *   const config = defineLocales({ locales: ['en', 'ro'], defaultLocale: 'en' });
 *
 *   declare module '@jobber-space/i18n-next/locales' {
 *     interface Register {
 *       locales: typeof config.locales;
 *     }
 *   }
 *
 *   export default config;
 */

/** Where an app names its languages' type (above); without it a locale is any string. */
// oxlint-disable-next-line typescript/no-empty-object-type -- filled by the app's declaration.
export interface Register {}

/** One of the app's languages. */
export type Locale = Register extends { locales: readonly (infer L extends string)[] } ? L : string;

export interface LocalesConfig<L extends string = Locale> {
  /** Every language of the app's interface, in the order a language switch lists them. */
  locales: readonly L[];
  /** The language of a visitor whose browser asks for none of them. */
  defaultLocale: NoInfer<L>;
  /**
   * The languages that write a language's name small mid-sentence («în română», «на русском»),
   * unlike English ("in Romanian"): `languageName` keeps it so in them.
   */
  lowercaseLanguageNames?: readonly NoInfer<L>[];
}

/** The app's languages, their literal types kept for `Register`. */
export function defineLocales<const L extends string>(config: LocalesConfig<L>): LocalesConfig<L> {
  return config;
}
