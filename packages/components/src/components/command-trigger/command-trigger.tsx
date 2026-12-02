'use client';

import * as SdkDialog from '@ui-sdk/react/dialog';
import type { ComponentProps } from 'react';

import { cn, mergeClass } from '#/utils/cn.js';

import { commandTriggerStyles } from './command-trigger.styles.js';

const styles = commandTriggerStyles();

const variants = {
  raised: commandTriggerStyles({ variant: 'raised' }),
  outline: commandTriggerStyles({ variant: 'outline' }),
};

/**
 * Looks like the search field and opens the menu: ui-sdk's DialogTrigger, so its
 * `data-slot` is `dialog-trigger`. Outside the dialog it takes the dialog's `controller`;
 * the icon, the placeholder and the key are its children:
 *
 *   <CommandTrigger controller={menu} aria-label="Search" aria-keyshortcuts={hint.ariaKeyshortcuts}>
 *     <SearchIcon aria-hidden />
 *     <CommandTriggerPlaceholder>Search</CommandTriggerPlaceholder>
 *     <KbdShortcut shortcut="mod+k" />
 *   </CommandTrigger>
 *
 * Its `shortcut` takes one key and no condition: an app with two keys, or keys that pause
 * on some pages, registers them with `useShortcut` and calls `controller.open()`. Where
 * there is no room for it, the same action is an `IconButton` rendered by a
 * `DialogTrigger`.
 *
 * `variant`: `raised` (the default) on a grey page or in the sidebar, `outline` in a white
 * bar.
 *
 * Its own component, without the menu's code: a page that renders only the button
 * (`@jobber-space/components/command-trigger`) loads the menu (`@jobber-space/components/command`) when it is wanted.
 */
export function CommandTrigger({
  variant = 'raised',
  className,
  ...props
}: ComponentProps<typeof SdkDialog.DialogTrigger> & {
  /** `raised` (the default) on a grey page or in the sidebar, `outline` in a white bar. */
  variant?: keyof typeof variants | undefined;
}) {
  return (
    <SdkDialog.DialogTrigger
      className={mergeClass(variants[variant].root(), className)}
      {...props}
    />
  );
}

/** The trigger's text, as a placeholder reads: what the menu finds. */
export function CommandTriggerPlaceholder({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span
      data-slot="command-trigger-placeholder"
      className={cn(styles.placeholder(), className)}
      {...props}
    />
  );
}
