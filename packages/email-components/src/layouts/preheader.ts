import { element } from '../html.js';
import type { Html } from '../html.js';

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

const hidden = {
  display: 'none',
  overflow: 'hidden',
  'line-height': '1px',
  opacity: 0,
  'max-height': 0,
  'max-width': 0,
  'mso-hide': 'all',
};

const preheaderLength = 200;

// Spam filters such as rspamd ignore these as preview padding, but count the
// direction marks U+200E and U+200F as hidden text, so those are left out.
const whiteSpace = '\xa0\u200C\u200B\u200D\uFEFF';

/**
 * The line mail clients show next to the subject in the inbox; hidden in the letter.
 *
 * Adapted from React Email's `Preview` (MIT, notice in this file): padded
 * with invisible characters to 200, so clients don't fill the rest of the line
 * with the start of the letter.
 */
export function createPreheader() {
  return function preheader(line: string): Html {
    const shown = line.slice(0, preheaderLength);
    const padding = whiteSpace.repeat(preheaderLength - shown.length);

    return element(
      'tr',
      {},
      element(
        'td',
        {},
        element('div', { style: hidden }, [shown, padding && element('div', {}, padding)]),
      ),
    );
  };
}
