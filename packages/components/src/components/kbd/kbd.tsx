import type { ComponentProps } from 'react';

import { cn } from '#/utils/cn.js';

import { kbdStyles } from './kbd.styles.js';

/** A key of a keyboard shortcut, e.g. <KbdGroup><Kbd>⌘</Kbd><Kbd>K</Kbd></KbdGroup>. */
export function Kbd({ className, ...props }: ComponentProps<'kbd'>) {
  return <kbd data-slot="kbd" className={cn(kbdStyles(), className)} {...props} />;
}

export function KbdGroup({ className, ...props }: ComponentProps<'kbd'>) {
  return (
    <kbd
      data-slot="kbd-group"
      className={cn('inline-flex items-center gap-0.5', className)}
      {...props}
    />
  );
}
