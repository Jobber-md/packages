import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';

import { LocaleProvider } from '@jobber-space/components/locale';
import { themeColors, viewportThemeColor } from '@jobber-space/components/theme';
import { Toaster } from '@jobber-space/components/toast';

import { cn } from '#/lib/cn';
import { geistMono, geistSans } from '#/lib/fonts';
import { playgroundLocale } from '#/lib/locale';
import { siteColorsScript } from '#/lib/site-colors';
import { PlaygroundBar } from '#/shell/playground-bar';
import { PlaygroundNav } from '#/shell/playground-nav';
import { PlaygroundPreferences } from '#/shell/playground-preferences';

import './globals.css';

/*
 * The playground of @jobber-space/components: an index, a page per component (src/catalog/) and the theme's
 * page (src/foundations/), under `next dev` only. English, no company, no
 * sign-in: the kit as it is, on @jobber-space/components alone.
 */
export const metadata: Metadata = {
  title: { template: '%s · Playground', default: 'Playground' },
};

export const viewport: Viewport = {
  viewportFit: 'cover',
  themeColor: viewportThemeColor(themeColors.page),
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang={playgroundLocale}
      suppressHydrationWarning
      className={cn(geistSans.variable, geistMono.variable)}
    >
      <body className="min-h-dvh font-sans text-md antialiased">
        {/* The colours chosen in the bar, before the first paint. */}
        <script dangerouslySetInnerHTML={{ __html: siteColorsScript }} />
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
