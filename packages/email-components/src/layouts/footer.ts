import { element } from '../html.js';
import type { Children, Html } from '../html.js';
import type { EmailTheme } from '../theme.js';

/** Small print under the card: who sent it and why. */
export function createFooter({ colors, fontFamily }: EmailTheme) {
  const style = {
    padding: '24px 8px 0',
    'font-family': fontFamily,
    'font-size': '12px',
    'line-height': '18px',
    color: colors.subtle,
  };

  return function footer(children: Children): Html {
    return element('tr', {}, element('td', { style }, children));
  };
}
