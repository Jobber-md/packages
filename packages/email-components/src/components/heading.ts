import { element } from '../html.js';
import type { Children, Html } from '../html.js';
import type { EmailTheme } from '../theme.js';

/** The letter's first line: the greeting, or what it is about. */
export function createHeading({ colors, fontFamily }: EmailTheme) {
  const style = {
    margin: '0 0 16px',
    'font-family': fontFamily,
    'font-size': '22px',
    'line-height': '30px',
    'font-weight': 600,
    color: colors.text,
  };

  return function heading(children: Children): Html {
    return element('h1', { style }, children);
  };
}
