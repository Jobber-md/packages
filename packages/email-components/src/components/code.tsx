import type { EmailTheme } from '../theme.js';

/** A one-time code, large and spaced so it is easy to read and type. */
export function createCode({ colors, codeFontFamily }: EmailTheme) {
  return function Code({ children }: { children: string }) {
    return (
      <p
        style={{
          margin: '8px 0 24px',
          padding: '16px 0',
          textAlign: 'center',
          fontFamily: codeFontFamily,
          fontSize: 32,
          lineHeight: '40px',
          fontWeight: 700,
          letterSpacing: 8,
          color: colors.text,
          backgroundColor: colors.page,
          borderRadius: 8,
        }}
      >
        {children}
      </p>
    );
  };
}
