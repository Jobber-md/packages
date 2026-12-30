'use client';

import * as HeadlessDialog from '@ui-sdk/react/dialog';
import type { ComponentProps } from 'react';

import type { Given } from '#/sdk/loose.js';
import { withSlot } from '#/sdk/with-slot.js';

import type { CommandTriggerVariant } from './command-trigger-variants.js';

/**
 * Looks like the search field and opens the menu: ui-sdk's DialogTrigger under a
 * `data-slot` of its own, `command-trigger`. Outside the dialog it takes the dialog's `controller`;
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
 * there is no room for it, the same action is an icon `Button` rendered by a
 * `DialogTrigger`.
 *
 * `variant`: raised without one, on a grey page or in the sidebar, `outline` in a white
 * bar.
 *
 * Its own component, without the menu's code: a page that renders only the button
 * (`@jobber-space/components/command-trigger`) loads the menu (`@jobber-space/components/command`) when it is wanted.
 */
export function CommandTrigger({
  variant,
  render,
  ...props
}: ComponentProps<typeof HeadlessDialog.DialogTrigger> & {
  /** raised without one, on a grey page or in the sidebar, `outline` in a white bar. */
  variant?: Given<CommandTriggerVariant>;
}) {
  return (
    <HeadlessDialog.DialogTrigger
      data-variant={variant}
      {...props}
      // ui-sdk's slot is `dialog-trigger`, which a dialog's own trigger keeps: ours (sdk/with-slot.ts).
      render={withSlot('command-trigger', 'button', render)}
    />
  );
}

/** The trigger's text, as a placeholder reads: what the menu finds. */
export function CommandTriggerPlaceholder(props: ComponentProps<'span'>) {
  return <span data-slot="command-trigger-placeholder" {...props} />;
}
