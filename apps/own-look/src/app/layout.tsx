import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import './look.css';

export const metadata: Metadata = { title: 'Reading room' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // The sidebar writes its saved width on <html> before React comes.
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
