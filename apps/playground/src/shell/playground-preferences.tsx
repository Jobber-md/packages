'use client';

import type { ReactNode } from 'react';

import { BrowserBarColor, colorScheme } from '@jobber-space/components/color-scheme';
import { Preferences, usePreference } from '@jobber-space/components/preferences';
import type { PreferenceLike } from '@jobber-space/components/preferences';

import { playgroundTheme } from './playground-theme';

// A module constant: <Preferences> applies the attributes again whenever the list's identity
// changes.
const PREFERENCES: readonly PreferenceLike[] = [colorScheme, playgroundTheme];

// By the theme as well: it changes the page's colour, and BrowserBarColor watches the scheme alone.
function BarColor() {
  const { value } = usePreference(playgroundTheme);

  return <BrowserBarColor key={value} property="--surface-page" />;
}

/**
 * The saved theme and scheme on <html> before the page paints, as an app sets it (`@jobber-space/components/preferences`),
 * and the browser's bar in the page's colour as either changes.
 */
export function PlaygroundPreferences({ children }: { children: ReactNode }) {
  return (
    <Preferences preferences={PREFERENCES}>
      <BarColor />
      {children}
    </Preferences>
  );
}
