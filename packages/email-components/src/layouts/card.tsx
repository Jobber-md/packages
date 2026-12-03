import type { ReactNode } from 'react';

import type { EmailTheme } from '../theme.js';

/** The card that holds the letter. */
export function createCard({ colors }: EmailTheme) {
  return function Card({ children }: { children: ReactNode }) {
    return (
      <tr>
        <td
          style={{
            padding: 32,
            backgroundColor: colors.card,
            border: `1px solid ${colors.border}`,
            borderRadius: 12,
          }}
        >
          {children}
        </td>
      </tr>
    );
  };
}
