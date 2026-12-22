'use client';

import type { ReactNode } from 'react';

import { BrowserBarColor, colorScheme } from '@jobber-space/components/color-scheme';
import { Preferences } from '@jobber-space/components/preferences';
import type { PreferenceLike } from '@jobber-space/components/preferences';

// A module constant: <Preferences> applies the attributes again whenever the list's identity
// changes.
const PREFERENCES: readonly PreferenceLike[] = [colorScheme];

/**
 * The saved theme on <html> before the page paints, as an app sets it (`@jobber-space/components/preferences`),
 * and the browser's bar in the page's colour as the theme changes.
 */
export function PlaygroundPreferences({ children }: { children: ReactNode }) {
  return (
    <Preferences preferences={PREFERENCES}>
      <BrowserBarColor property="--surface-page" />
      {children}
    </Preferences>
  );
}
