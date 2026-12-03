/** Some languages write a language's name small («română», «румынский»): an option or a cell that opens with it takes a capital. */
export function capitalize(text: string, locale: string): string {
  return text.charAt(0).toLocaleUpperCase(locale) + text.slice(1);
}

/** What `languageNameIn` needs of a formatter: `createFormatter()`. */
export interface LanguageNameFormatter {
  displayName: (value: string, options: Intl.DisplayNamesOptions) => string;
}

/**
 * A language's name in the UI's language (`uiLocale`), the same on the server and in every
 * browser: Safari's engine asks ICU for the stand-alone form and writes «Румынский», Node and
 * Chrome write «румынский», so a name rendered on the server and again in Safari didn't
 * hydrate. `small`: the UI languages that write it small mid-sentence («în română», «на
 * румынском»), unlike English ("in Romanian"). Mid-sentence as it is; an option or a cell that
 * opens with it goes through `capitalize`.
 */
export function languageNameIn(
  format: LanguageNameFormatter,
  code: string,
  uiLocale: string,
  small: readonly string[],
): string {
  const name = format.displayName(code, { type: 'language' });

  return small.includes(uiLocale)
    ? name.charAt(0).toLocaleLowerCase(uiLocale) + name.slice(1)
    : name;
}
