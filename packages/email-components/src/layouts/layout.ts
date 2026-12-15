import { element } from '../html.js';
import type { Children } from '../html.js';
import type { EmailTheme } from '../theme.js';

/** A frame's table: a layout, not a table for a screen reader. */
const table = { role: 'presentation', width: '100%', cellPadding: 0, cellSpacing: 0 };

/**
 * The frame every letter shares, and the letter's whole HTML: a centred column up to 560px on
 * the page's colour, built from tables, the only layout every mail client (Outlook included)
 * renders. `lang` is the letter's language, for the screen reader and the client's translator.
 *
 *   layout({ lang: 'en', title: subject }, [
 *     preheader('…'),
 *     card([logo({ logo: image, alt: 'Example Shop' }), heading('…'), text('…')]),
 *     footer('…'),
 *   ])
 */
export function createLayout({ colors, fontFamily }: EmailTheme) {
  return function layout(
    { lang, title }: { lang: string; title: string },
    children: Children,
  ): string {
    const head = element('head', {}, [
      element('meta', { charSet: 'utf-8' }),
      element('meta', { name: 'viewport', content: 'width=device-width, initial-scale=1' }),
      element('meta', { name: 'color-scheme', content: 'light' }),
      element('meta', { name: 'supported-color-schemes', content: 'light' }),
      element('title', {}, title),
    ]);
    const column = element(
      'table',
      { ...table, style: { 'max-width': '560px' } },
      element('tbody', {}, children),
    );
    const page = element(
      'table',
      { ...table, style: { 'background-color': colors.page } },
      element(
        'tbody',
        {},
        element(
          'tr',
          {},
          // The font for a row of the project's own beside the card, which sets none.
          element(
            'td',
            { align: 'center', style: { padding: '32px 16px', 'font-family': fontFamily } },
            column,
          ),
        ),
      ),
    );
    const body = element(
      'body',
      { style: { margin: 0, padding: 0, 'background-color': colors.page } },
      page,
    );

    return `<!DOCTYPE html>${element('html', { lang, dir: 'ltr' }, [head, body]).toString()}`;
  };
}
