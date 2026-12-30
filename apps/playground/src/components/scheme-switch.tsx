'use client';

import { MoonIcon, SunIcon } from 'lucide-react';
import type { MouseEvent } from 'react';

import { Button } from '@jobber-space/components/button';
import { colorScheme } from '@jobber-space/components/color-scheme';
import { Tooltip, TooltipContent, TooltipTrigger } from '@jobber-space/components/tooltip';

import { cn } from '#/lib/cn';

// Reads the scheme when the change happens, the system's included while the choice is `system`.
function toggle() {
  colorScheme.set(colorScheme.get().resolved === 'dark' ? 'light' : 'dark');
}

// The new scheme spreads from the button in a circle where View Transitions exist.
function handleClick(event: MouseEvent<HTMLElement>) {
  if (!('startViewTransition' in document)) {
    toggle();

    return;
  }

  const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
  const x = left + width / 2;
  const y = top + height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

  const { style } = document.documentElement;

  style.setProperty('--scheme-reveal-x', `${x}px`);
  style.setProperty('--scheme-reveal-y', `${y}px`);
  style.setProperty('--scheme-reveal-radius', `${radius}px`);

  // A new transition skips one still running: it ends on its scheme, and this one starts there.
  document.startViewTransition({ update: toggle, types: ['scheme-reveal'] });
}

/**
 * Switches between light and dark; the new scheme spreads from the button in a
 * circle (`scheme-reveal` in globals.css). The icons follow the `dark:` variant, so
 * they are right in the first HTML. Their transitions are `!important` to outlive
 * the pause on transitions while the colours swap (`colorScheme`), on for the rest of the page.
 */
export function SchemeSwitch() {
  return (
    <Tooltip type="label">
      <TooltipTrigger
        render={
          <Button variant="ghost" tone="neutral" aria-label="Light or dark" onClick={handleClick} />
        }
      >
        <SunIcon
          className={cn(
            'absolute',
            'scale-100 rotate-0 opacity-100',
            'dark:scale-75 dark:rotate-90 dark:opacity-0',
            'transition-[opacity,rotate,scale]! duration-250!',
            'ease-out!',
            'motion-reduce:transition-opacity!',
          )}
        />
        <MoonIcon
          className={cn(
            'absolute',
            'scale-75 -rotate-90 opacity-0',
            'dark:scale-100 dark:rotate-0 dark:opacity-100',
            'transition-[opacity,rotate,scale]! duration-250!',
            'ease-out!',
            'motion-reduce:transition-opacity!',
          )}
        />
      </TooltipTrigger>
      <TooltipContent>Light or dark</TooltipContent>
    </Tooltip>
  );
}
