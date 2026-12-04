import type { MessageKey } from './m.js';

/** What `createFormatter()` (`@jobber-space/i18n/formatter`) gives. */
export type {
  DateTimeFormatOptions,
  Formatter,
  NumberFormatOptions,
  RelativeTimeFormatOptions,
} from './formatter.js';

export { capitalize, languageNameIn } from './language-name.js';
export type { LanguageNameFormatter } from './language-name.js';

export { hasLocale, preferredLocale } from './locales.js';

/**
 * Every UI key and its ICU arguments (`never` for a text without any). Empty here: each owner of
 * texts adds its keys, the file `i18n-messages` writes for it (`declare module`), so the engine
 * holds no texts of its own.
 */
// oxlint-disable-next-line typescript/no-empty-interface -- filled by declaration merging
export interface MessageValues {}

/** The letters' keys and their ICU arguments, filled the same way (`./mail-translator`). */
// oxlint-disable-next-line typescript/no-empty-interface -- filled by declaration merging
export interface MailMessageValues {}

/** Any text's full key, so a key written anywhere is checked against the catalog. */
export type MessagePath = MessageKey;

export { m, readMessage, setMessageResolver } from './m.js';
export type { Message, MessageKey, Tag, Translate } from './m.js';

export { codeKey, enumKey, issueValues, messageKey } from './codes.js';
export type { CodeKey } from './codes.js';
