import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { LocaleProvider } from '@jobber-space/components/locale';
import { Toaster } from '@jobber-space/components/toast';

import { playgroundLocale } from '#/lib/locale';

import '../bare.css';

export const metadata: Metadata = {
  title: { template: '%s, bare · Playground', default: 'Playground' },
};

/*
 * A root layout of its own, so that no stylesheet of the playground's is on the page: a component on
 * `required.css` alone, as it reaches an app that has written nothing yet. Tailwind's reset is on every
 * other page, and hides there what `required.css` lacks.
 */
export default function BareLayout({ children }: { children: ReactNode }) {
  return (
    // The sidebar writes its saved state on <html> before React comes.
    <html lang={playgroundLocale} suppressHydrationWarning>
      <body>
        <LocaleProvider locale={playgroundLocale}>
          {children}
          <Toaster />
        </LocaleProvider>
      </body>
    </html>
  );
}
