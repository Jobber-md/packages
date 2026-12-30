'use client';

import { SwatchBookIcon } from 'lucide-react';

import { Button } from '@jobber-space/components/button';
import {
  Menu,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuRadioGroup,
  MenuRadioItem,
  MenuRadioItemIndicator,
  MenuTrigger,
} from '@jobber-space/components/menu';
import { usePreference } from '@jobber-space/components/preferences';

import { playgroundTheme } from './playground-theme';

const names = { default: 'Default', retro: 'Retro', minimal: 'Minimal' } as const;

/** The look every part on the page is drawn in, kept between visits. */
export function ThemeMenu() {
  const { value } = usePreference(playgroundTheme);

  return (
    <Menu>
      <MenuTrigger render={<Button variant="ghost" tone="neutral" aria-label="Theme" />}>
        <SwatchBookIcon aria-hidden />
      </MenuTrigger>
      <MenuContent align="end">
        <MenuGroup>
          <MenuGroupLabel>Theme</MenuGroupLabel>
          <MenuRadioGroup value={value} onValueChange={(next) => playgroundTheme.set(next)}>
            {playgroundTheme.values.map((theme) => (
              <MenuRadioItem key={theme} value={theme}>
                <MenuRadioItemIndicator />
                {names[theme]}
              </MenuRadioItem>
            ))}
          </MenuRadioGroup>
        </MenuGroup>
      </MenuContent>
    </Menu>
  );
}
