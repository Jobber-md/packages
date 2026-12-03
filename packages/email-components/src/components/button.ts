import { element, ownMarkup } from '../html.js';
import type { Children, Html } from '../html.js';
import type { EmailTheme } from '../theme.js';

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
 * Adapted from React Email's `Button` (MIT, notice in this file). Outlook ignores padding on
 * links, so hidden hair spaces stretched with `mso-font-width` stand in for the padding on the
 * sides, and `mso-text-raise` for the top and bottom. The markup in the conditional comments is
 * built from numbers only.
 */
export function createButton({ colors, fontFamily }: EmailTheme) {
  const spaces = '&#8202;'.repeat(sideSpacer.count);
  const before = `<!--[if mso]><i style="mso-font-width:${sideSpacer.fontWidth * 100}%;mso-text-raise:${pt(buttonPadding.y * 2)}px" hidden>${spaces}</i><![endif]-->`;
  const after = `<!--[if mso]><i style="mso-font-width:${sideSpacer.fontWidth * 100}%" hidden>${spaces}&#8203;</i><![endif]-->`;

  const link = {
    display: 'inline-block',
    'max-width': '100%',
    padding: `${buttonPadding.y}px ${buttonPadding.x}px`,
    'mso-padding-alt': '0px',
    'font-family': fontFamily,
    'font-size': '16px',
    'line-height': '100%',
    'font-weight': 600,
    color: colors.onPrimary,
    'background-color': colors.primary,
    'text-decoration': 'none',
    'border-radius': '8px',
  };
  const label = {
    display: 'inline-block',
    'max-width': '100%',
    'line-height': '120%',
    'mso-padding-alt': '0px',
    'mso-text-raise': `${pt(buttonPadding.y)}px`,
  };

  return function button({ href }: { href: string }, children: Children): Html {
    return element(
      'p',
      { style: { margin: '8px 0 24px' } },
      element('a', { href, target: '_blank', style: link }, [
        element('span', {}, ownMarkup(before)),
        element('span', { style: label }, children),
        element('span', {}, ownMarkup(after)),
      ]),
    );
  };
}
