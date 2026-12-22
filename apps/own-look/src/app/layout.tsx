import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import './look.css';
import './popups.css';

export const metadata: Metadata = { title: 'Reading room' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
