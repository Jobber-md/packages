import { languageNameIn } from '@jobber-space/i18n';
import type { LanguageNameFormatter } from '@jobber-space/i18n';

import { lowercaseLanguageNames } from './locales-of-app.js';

/**
 * A language's name in the UI's language (`uiLocale`), the same on the server and in every
 * browser. Mid-sentence as it is; an option or a cell that opens with it goes through
 * `capitalize`.
 */
export function languageName(
  format: LanguageNameFormatter,
  code: string,
  uiLocale: string,
): string {
  return languageNameIn(format, code, uiLocale, lowercaseLanguageNames);
}
