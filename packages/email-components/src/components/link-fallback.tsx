import type { ReactNode } from 'react';

import type { EmailTheme } from '../theme.js';

/** The button's link written out, for clients that block the button or strip links. */
export function createLinkFallback({ colors, fontFamily }: EmailTheme) {
  return function LinkFallback({ href, children }: { href: string; children: ReactNode }) {
    return (
      <p
        style={{
          margin: '0 0 16px',
          fontFamily,
          fontSize: 13,
          lineHeight: '20px',
          color: colors.muted,
        }}
      >
        {children}
        <br />
        <a href={href} style={{ color: colors.primaryText, wordBreak: 'break-all' }}>
          {href}
        </a>
      </p>
    );
  };
}
