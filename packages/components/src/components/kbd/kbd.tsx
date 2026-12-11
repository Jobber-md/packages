import type { ComponentProps } from 'react';

/**
 * A key of a keyboard shortcut, e.g. <KbdGroup><Kbd>⌘</Kbd><Kbd>K</Kbd></KbdGroup>. Its look is
 * CSS (kbd.css).
 */
export function Kbd(props: ComponentProps<'kbd'>) {
  return <kbd data-slot="kbd" {...props} />;
}

export function KbdGroup(props: ComponentProps<'kbd'>) {
  return <kbd data-slot="kbd-group" {...props} />;
}
