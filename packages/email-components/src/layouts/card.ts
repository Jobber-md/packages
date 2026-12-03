import { element } from '../html.js';
import type { Children, Html } from '../html.js';
import type { EmailTheme } from '../theme.js';

/** The card that holds the letter. */
export function createCard({ colors }: EmailTheme) {
  const style = {
    padding: '32px',
    'background-color': colors.card,
    border: `1px solid ${colors.border}`,
    'border-radius': '12px',
  };

  return function card(children: Children): Html {
    return element('tr', {}, element('td', { style }, children));
  };
}
