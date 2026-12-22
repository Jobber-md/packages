import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import './fields.css';
import './look.css';

export const metadata: Metadata = { title: 'Reading room' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
