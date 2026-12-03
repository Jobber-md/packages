import { element } from '../html.js';
import type { Html } from '../html.js';
import type { EmailTheme } from '../theme.js';

/** A one-time code, large and spaced so it is easy to read and type. */
export function createCode({ colors, codeFontFamily }: EmailTheme) {
  const style = {
    margin: '8px 0 24px',
    padding: '16px 0',
    'text-align': 'center',
    'font-family': codeFontFamily,
    'font-size': '32px',
    'line-height': '40px',
    'font-weight': 700,
    'letter-spacing': '8px',
    color: colors.text,
    'background-color': colors.page,
    'border-radius': '8px',
  };

  return function code(value: string): Html {
    return element('p', { style }, value);
  };
}
