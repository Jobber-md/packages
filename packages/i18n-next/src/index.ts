/*
 * The engine, by this package's name. A package of the app that depends on this one alone names
 * the engine's values (`m`, `codeKey`) here, and `i18n-messages` adds the types of its keys here
 * (`declare module '@jobber-space/i18n-next'`), as the engine's own name doesn't resolve in it.
 * The interfaces it adds to, `MessageValues` and `MailMessageValues`, are re-exported by name:
 * TypeScript merges a `declare module` into the engine's interface only through such a name, so
 * one left out of this list loses the app's keys. Every name of the engine is here.
 */
export {
  capitalize,
  codeKey,
  enumKey,
  hasLocale,
  issueValues,
  languageNameIn,
  m,
  messageKey,
  preferredLocale,
  readMessage,
  setMessageResolver,
} from '@jobber-space/i18n';
export type {
  CodeKey,
  DateTimeFormatOptions,
  Formatter,
  LanguageNameFormatter,
  MailMessageValues,
  Message,
  MessageKey,
  MessagePath,
  MessageValues,
  NumberFormatOptions,
  RelativeTimeFormatOptions,
  Tag,
  Translate,
} from '@jobber-space/i18n';
