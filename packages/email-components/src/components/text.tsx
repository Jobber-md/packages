import type { ReactNode } from 'react';

import type { EmailTheme } from '../theme.js';

/** A paragraph; `muted` is smaller and paler, for what is said besides. */
export function createText({ colors, fontFamily }: EmailTheme) {
  return function Text({
    tone = 'default',
    children,
  }: {
    tone?: 'default' | 'muted';
    children: ReactNode;
  }) {
    return (
      <p
        style={{
          margin: '0 0 16px',
          fontFamily,
          fontSize: tone === 'muted' ? 14 : 16,
          lineHeight: tone === 'muted' ? '22px' : '24px',
          color: tone === 'muted' ? colors.muted : colors.text,
        }}
      >
        {children}
      </p>
    );
  };
}
