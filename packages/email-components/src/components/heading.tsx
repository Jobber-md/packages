import type { ReactNode } from 'react';

import type { EmailTheme } from '../theme.js';

/** The letter's first line: the greeting, or what it is about. */
export function createHeading({ colors, fontFamily }: EmailTheme) {
  return function Heading({ children }: { children: ReactNode }) {
    return (
      <h1
        style={{
          margin: '0 0 16px',
          fontFamily,
          fontSize: 22,
          lineHeight: '30px',
          fontWeight: 600,
          color: colors.text,
        }}
      >
        {children}
      </h1>
    );
  };
}
