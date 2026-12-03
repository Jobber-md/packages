import { element } from '../html.js';
import type { Children, Html } from '../html.js';
import type { EmailTheme } from '../theme.js';

/** The button's link written out, for clients that block the button or strip links. */
export function createLinkFallback({ colors, fontFamily }: EmailTheme) {
  const style = {
    margin: '0 0 16px',
    'font-family': fontFamily,
    'font-size': '13px',
    'line-height': '20px',
    color: colors.muted,
  };
  const link = { color: colors.primaryText, 'word-break': 'break-all' };

  return function linkFallback({ href }: { href: string }, children: Children): Html {
    return element('p', { style }, [
      children,
      element('br'),
      element('a', { href, style: link }, href),
    ]);
  };
}
