import type { ComponentProps } from 'react';

import { withLook } from '#/sdk/look.js';
import type { Look } from '#/variants/variant-of.js';

/**
 * A key of a keyboard shortcut, e.g. <KbdGroup><Kbd>⌘</Kbd><Kbd>K</Kbd></KbdGroup>. Its look is
 * the app's CSS.
 */
export function Kbd(props: ComponentProps<'kbd'> & Look<'kbd'>) {
  return <kbd data-slot="kbd" {...withLook('kbd', props)} />;
}

export function KbdGroup(props: ComponentProps<'kbd'>) {
  return <kbd data-slot="kbd-group" {...props} />;
}
