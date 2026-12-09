// The pseudo-locale (`compileMessages({ pseudoLocale: true })`, `withI18n` of @jobber-space/i18n-next
// in `next dev`): the default locale's texts written so that what isn't translated and a layout
// that breaks with longer words show at a glance, `[Ŝéééţţîîñĝš]`, without waiting for a translator.
// The ICU stays as it is: arguments, `#`, tags, and every case of a plural and a select, whose
// texts are written the same way.
import { parse, TYPE } from '@formatjs/icu-messageformat-parser';
import { printAST } from '@formatjs/icu-messageformat-parser/printer.js';

/**
 * The pseudo-locale's code: the default locale's language in the region kept for private use, as
 * Google's `en-XA`. Its plural rules are the language's, so a plural's cases are those of the texts
 * it is made of (ru's `few` and `many` too).
 */
export function pseudoLocaleOf(defaultLocale) {
  return `${defaultLocale.split('-')[0]}-XA`;
}

// A Latin letter and its accented look-alike, as Google's en-XA writes them: one UTF-16 unit
// each, so `split('')` takes them apart.
const LATIN = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const LOOK_ALIKES = 'åƀçðéƒĝĥîĵķļɱñöþǫŕšţûṽŵẋýžÅƁÇÐÉƑĜĤÎĴĶĻṀÑÖÞǪŔŠŢÛṼŴẊÝŽ'.split('');
const ACCENTED = Object.fromEntries(LATIN.map((letter, index) => [letter, LOOK_ALIKES[index]]));

// The vowels, written twice: a text about a third longer, as a translation often is.
const VOWEL = /[aeiouyAEIOUYаеёиоуыэюяАЕЁИОУЫЭЮЯ]/u;

/** A run of text, accented and lengthened. */
function pseudoLiteral(text) {
  return [...text]
    .map((letter) => {
      const written = ACCENTED[letter] ?? letter;

      return VOWEL.test(letter) ? written + written : written;
    })
    .join('');
}

/** The elements with their texts rewritten, the rest as it is. */
function pseudoElements(elements) {
  return elements.map((element) => {
    switch (element.type) {
      case TYPE.literal:
        return { ...element, value: pseudoLiteral(element.value) };
      case TYPE.tag:
        return { ...element, children: pseudoElements(element.children) };
      case TYPE.plural:
      case TYPE.select:
        return {
          ...element,
          options: Object.fromEntries(
            Object.entries(element.options).map(([selector, option]) => [
              selector,
              { ...option, value: pseudoElements(option.value) },
            ]),
          ),
        };
      default:
        return element;
    }
  });
}

/** An ICU message of the default locale as the pseudo-locale writes it: an ICU message too. */
export function pseudoText(text) {
  const elements = parse(text, { ignoreTag: false });

  return printAST([
    { type: TYPE.literal, value: '[' },
    ...pseudoElements(elements),
    { type: TYPE.literal, value: ']' },
  ]);
}
