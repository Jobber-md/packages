import type { ReactNode } from 'react';

import type { EmailTheme } from '../theme.js';

/*
 * The frame every letter shares: a centred column up to 560px on the page's colour,
 * built from tables, the only layout every mail client (Outlook included) renders.
 *
 *   <Layout lang="en" title={subject}>
 *     <Preheader>…</Preheader>
 *     <Card>
 *       <Logo logo={logo} alt="Example Shop" />
 *       …
 *     </Card>
 *     <Footer>…</Footer>
 *   </Layout>
 */
export function createLayout({ colors }: EmailTheme) {
  return function Layout({
    lang,
    title,
    children,
  }: {
    /** The letter's language, for the screen reader and the client's translator. */
    lang: string;
    title: string;
    children: ReactNode;
  }) {
    return (
      <html lang={lang} dir="ltr">
        <head>
          <meta charSet="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <meta name="color-scheme" content="light" />
          <meta name="supported-color-schemes" content="light" />
          <title>{title}</title>
        </head>
        <body style={{ margin: 0, padding: 0, backgroundColor: colors.page }}>
          <table
            role="presentation"
            width="100%"
            cellPadding={0}
            cellSpacing={0}
            style={{ backgroundColor: colors.page }}
          >
            <tbody>
              <tr>
                {/* oxlint-disable-next-line jsx-a11y/control-has-associated-label -- a cell of a layout table, its content is the letter */}
                <td align="center" style={{ padding: '32px 16px' }}>
                  <table
                    role="presentation"
                    width="100%"
                    cellPadding={0}
                    cellSpacing={0}
                    style={{ maxWidth: 560 }}
                  >
                    <tbody>{children}</tbody>
                  </table>
                </td>
              </tr>
            </tbody>
          </table>
        </body>
      </html>
    );
  };
}
