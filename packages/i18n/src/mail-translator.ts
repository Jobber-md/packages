import { catalogTranslator } from './catalog-translator.js';
import type { CatalogTranslator } from './catalog-translator.js';
import type { MailMessageValues } from './index.js';

export type { MailMessageValues } from './index.js';

/*
 * The letters' translator, apart from the UI's catalog so an app never ships them to the
 * browser. Keys and their values are checked against MailMessageValues, which the owner of the
 * letters adds from its `messages/mail/<locale>.json`.
 */

export type MailTranslator = CatalogTranslator<MailMessageValues>;

/** `t('invitation.subject')` in the recipient's language; a letter with a date passes the reader's `timeZone`. */
export type CreateMailTranslator<Locale extends string = string> = (
  locale: Locale,
  options?: { timeZone?: string },
) => MailTranslator;

/** The letters' `createMailTranslator` over their catalog: `mailTranslatorFor({ de, fr })`. */
export function mailTranslatorFor<Locale extends string>(
  catalogs: Record<Locale, object>,
): CreateMailTranslator<Locale> {
  return catalogTranslator<MailMessageValues, Locale>(catalogs);
}
