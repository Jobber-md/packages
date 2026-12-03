import type { CSSProperties, ReactNode } from 'react';

import type { EmailTheme } from '../theme.js';

// Outlook's own properties, unknown to React's types; React writes them as is.
type MsoStyle = CSSProperties & { msoPaddingAlt?: string; msoTextRaise?: number };

/*!
 * Contains code adapted from React Email (https://github.com/resend/react-email).
 *
 * Copyright 2024 Plus Five Five, Inc
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy of
 * this software and associated documentation files (the "Software"), to deal in
 * the Software without restriction, including without limitation the rights to
 * use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
 * the Software, and to permit persons to whom the Software is furnished to do so,
 * subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS
 * FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
 * COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER
 * IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
 * CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 */

const buttonPadding = { x: 24, y: 14 };

/** px to the pt Outlook measures `mso-text-raise` in. */
const pt = (px: number) => (px * 3) / 4;

/**
 * A run of hair spaces (each about 1px) and the `mso-font-width` that stretches
 * them to `width` px; `mso-font-width` stops at 500%, so wider runs add spaces.
 */
function msoSpacer(width: number): { fontWidth: number; count: number } {
  let count = 1;

  while (width / count / 2 > 5) {
    count++;
  }

  return { fontWidth: width / count / 2, count };
}

const sideSpacer = msoSpacer(buttonPadding.x);

/**
 * The letter's one action: a link styled as a button.
 *
 * Adapted from React Email's `Button` (MIT, notice in this file). Outlook
 * ignores padding on links, so hidden hair spaces stretched with `mso-font-width`
 * stand in for the padding on the sides, and `mso-text-raise` for the top and
 * bottom. The markup in the conditional comments is built from numbers only.
 */
export function createButton({ colors, fontFamily }: EmailTheme) {
  return function Button({ href, children }: { href: string; children: ReactNode }) {
    const spaces = '&#8202;'.repeat(sideSpacer.count);
    const before = `<!--[if mso]><i style="mso-font-width:${sideSpacer.fontWidth * 100}%;mso-text-raise:${pt(buttonPadding.y * 2)}px" hidden>${spaces}</i><![endif]-->`;
    const after = `<!--[if mso]><i style="mso-font-width:${sideSpacer.fontWidth * 100}%" hidden>${spaces}&#8203;</i><![endif]-->`;
    const link: MsoStyle = {
      display: 'inline-block',
      maxWidth: '100%',
      padding: `${buttonPadding.y}px ${buttonPadding.x}px`,
      msoPaddingAlt: '0px',
      fontFamily,
      fontSize: 16,
      lineHeight: '100%',
      fontWeight: 600,
      color: colors.onPrimary,
      backgroundColor: colors.primary,
      textDecoration: 'none',
      borderRadius: 8,
    };
    const label: MsoStyle = {
      display: 'inline-block',
      maxWidth: '100%',
      lineHeight: '120%',
      msoPaddingAlt: '0px',
      msoTextRaise: pt(buttonPadding.y),
    };

    return (
      <p style={{ margin: '8px 0 24px' }}>
        <a href={href} target="_blank" style={link}>
          <span dangerouslySetInnerHTML={{ __html: before }} />
          <span style={label}>{children}</span>
          <span dangerouslySetInnerHTML={{ __html: after }} />
        </a>
      </p>
    );
  };
}
