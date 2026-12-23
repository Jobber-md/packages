/** Some languages write a language's name small («română», «румынский»): an option or a cell that opens with it takes a capital. */
export function capitalize(text: string, locale: string): string {
  return text.charAt(0).toLocaleUpperCase(locale) + text.slice(1);
}

/** What `languageName` needs of a formatter: `createFormatter()`. */
export interface LanguageNameFormatter {
  displayName: (value: string, options: Intl.DisplayNamesOptions) => string;
}

/**
 * The languages that write a language's name small mid-sentence («în română», «на румынском»), a
 * rule of theirs and not a project's choice. English and German aren't among them ("in Romanian").
 */
const small = new Set(
  'be bg bs ca cs da es et eu fi fr gl hr hu it lt lv mk nb nn no pl pt ro ru sk sl sr sv uk'.split(
    ' ',
  ),
);

/**
 * A language's name in the UI's language (`uiLocale`), the same on the server and in every
 * browser: Safari's engine asks ICU for the stand-alone form and writes «Румынский», Node and
 * Chrome write «румынский», so a name rendered on the server and again in Safari didn't
 * hydrate. Mid-sentence as it is; an option or a cell that opens with it goes through `capitalize`.
 */
export function languageName(
  format: LanguageNameFormatter,
  code: string,
  uiLocale: string,
): string {
  const name = format.displayName(code, { type: 'language' });

  return small.has(uiLocale.split('-')[0] ?? '')
    ? name.charAt(0).toLocaleLowerCase(uiLocale) + name.slice(1)
    : name;
}
