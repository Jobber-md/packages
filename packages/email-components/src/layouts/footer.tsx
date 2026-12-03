import type { ReactNode } from 'react';

import type { EmailTheme } from '../theme.js';

/** Small print under the card: who sent it and why. */
export function createFooter({ colors, fontFamily }: EmailTheme) {
  return function Footer({ children }: { children: ReactNode }) {
    return (
      <tr>
        <td
          style={{
            padding: '24px 8px 0',
            fontFamily,
            fontSize: 12,
            lineHeight: '18px',
            color: colors.subtle,
          }}
        >
          {children}
        </td>
      </tr>
    );
  };
}
