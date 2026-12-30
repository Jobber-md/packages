import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';

import { viewportThemeColor } from '@jobber-space/components/color-scheme';
import { LocaleProvider } from '@jobber-space/components/locale';
import { Toaster } from '@jobber-space/components/toast';

import { cn } from '#/lib/cn';
import { courierPrime, geistMono, geistSans } from '#/lib/fonts';
import { playgroundLocale } from '#/lib/locale';
import { PlaygroundBar } from '#/shell/playground-bar';
import { PlaygroundNav } from '#/shell/playground-nav';
import { PlaygroundPreferences } from '#/shell/playground-preferences';

import '../globals.css';

/*
 * The playground of @jobber-space/components: an index and a page per component (src/catalog/), under
 * `next dev` only, in a look of its own (src/look/). English, no company, no sign-in: the kit as it is,
 * on @jobber-space/components alone.
 */
export const metadata: Metadata = {
  title: { template: '%s · Playground', default: 'Playground' },
};

export const viewport: Viewport = {
  viewportFit: 'cover',
  // The page's background, --surface in tokens.css.
  themeColor: viewportThemeColor({ light: '#ffffff', dark: '#15161a' }),
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang={playgroundLocale}
      suppressHydrationWarning
      className={cn(geistSans.variable, geistMono.variable, courierPrime.variable)}
    >
      <body className="min-h-dvh font-sans text-md antialiased">
        {/* The kit's parts format dates and numbers in it, on the server too. */}
        <LocaleProvider locale={playgroundLocale}>
          <PlaygroundPreferences>
            <PlaygroundBar />
            <div className="flex">
              <PlaygroundNav />
              <div className="min-w-0 flex-1">{children}</div>
            </div>
            <Toaster />
          </PlaygroundPreferences>
        </LocaleProvider>
      </body>
    </html>
  );
}
