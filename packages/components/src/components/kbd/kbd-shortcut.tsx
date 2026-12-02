'use client';

import { formatShortcut } from '@ui-sdk/react/shortcuts';
import { useSyncExternalStore } from 'react';
import type { ComponentProps } from 'react';

import { Kbd } from './kbd.js';

export interface KbdShortcutProps extends Omit<ComponentProps<'kbd'>, 'children'> {
  /** The keys, as `useShortcut` takes them: `'mod+k'`, `'/'`. */
  shortcut: string;
}

const subscribeToNothing = () => () => {};

/**
 * A shortcut as the person's keyboard shows it: ⌘K on Apple platforms, Ctrl+K elsewhere.
 * The platform is only known in the browser, so it renders nothing on the server and in
 * the static shell, rather than one platform's keys that change after hydration
 * (`useShortcutHint` would).
 */
export function KbdShortcut({ shortcut, ...props }: KbdShortcutProps) {
  const mounted = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );

  if (!mounted) {
    return null;
  }

  return (
    <Kbd data-slot="kbd-shortcut" {...props}>
      {formatShortcut(shortcut)}
    </Kbd>
  );
}
