import { element } from '../html.js';
import type { Children, Html } from '../html.js';
import type { EmailTheme } from '../theme.js';

/** A paragraph. */
export function createText({ colors, fontFamily }: EmailTheme) {
  const style = {
    margin: '0 0 16px',
    'font-family': fontFamily,
    'font-size': '16px',
    'line-height': '24px',
    color: colors.text,
  };

  return function text(children: Children): Html {
    return element('p', { style }, children);
  };
}

/** A smaller and paler paragraph, for what is said besides. */
export function createMutedText({ colors, fontFamily }: EmailTheme) {
  const style = {
    margin: '0 0 16px',
    'font-family': fontFamily,
    'font-size': '14px',
    'line-height': '22px',
    color: colors.muted,
  };

  return function mutedText(children: Children): Html {
    return element('p', { style }, children);
  };
}
