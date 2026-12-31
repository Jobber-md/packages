'use client';

import { usePart, usePrimitive } from '@ui-sdk/react/primitive';
import type { PartProps } from '@ui-sdk/react/primitive';
import type { ComponentProps, ReactNode } from 'react';

import { withLook } from '#/sdk/look.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import type { Look } from '#/variants/variant-of.js';

import { actionBar } from './action-bar.primitive.js';
import type { ActionBarOptions } from './action-bar.primitive.js';

export type ActionBarProps = ActionBarOptions &
  Loose<PartProps<'section'>> &
  Look<'action-bar'> & {
    /** A region of the page: "3 chosen". */
    'aria-label': string;
  };

/**
 * What to do with the chosen rows: how many, the actions, a button that lets go of them. Render
 * it after the table, open while something is chosen: it rises into place, floats over the
 * bottom of the window until the list ends, and fades out once nothing is chosen.
 *
 * ```tsx
 * <ActionBar
 *   aria-label={`${count} chosen`}
 *   open={chosen.length > 0}
 *   onOpenChange={(open) => !open && clear()}
 * >
 *   <ActionBarLabel>{count} chosen</ActionBarLabel>
 *   <Separator orientation="vertical" />
 *   <Button size="sm" variant="outline" tone="neutral">…</Button>
 *   <Button size="sm" tone="danger">…</Button>
 *   <Separator orientation="vertical" />
 *   <ActionBarClear aria-label="Clear the selection" />
 * </ActionBar>
 * ```
 *
 * The page holds `open`: the bar's × and Escape inside it only ask, through `onOpenChange(false,
 * { reason })`, and the page lets go of its rows. Focus inside a leaving bar goes back where it
 * came from (the row's checkbox). The props go to the panel, a `section`; the dock around it
 * only places it. Our own primitive (action-bar.primitive.ts): ui-sdk doesn't ship one.
 */
export function ActionBar({ open, onOpenChange, onOpenChangeComplete, ...props }: ActionBarProps) {
  const handle = usePrimitive(actionBar, { open, onOpenChange, onOpenChangeComplete });
  const panel = usePart(handle, 'root', {}, defined(withLook('action-bar', props)), 'section');

  return usePart(handle, 'dock', {}, { children: panel }, 'div');
}

/** "3 chosen": announced as it changes. */
export function ActionBarLabel(props: ComponentProps<'span'>) {
  return <span data-slot="action-bar-label" aria-live="polite" {...props} />;
}

export type ActionBarClearProps = Loose<PartProps<'button'>> & {
  /** An icon or a word of one's own in place of the ×. */
  children?: ReactNode;
  /** It has no text, so this is all a screen reader gets, and its tooltip. */
  'aria-label': string;
};

/**
 * The × that lets go of every chosen row: the bar's `onOpenChange(false)`, reason
 * `clear-press`, as Escape inside the bar is `escape-key`. Its look is the app's CSS
 * by its slot, `action-bar-clear`, the × too, on an empty
 * `action-bar-clear-icon`; it stands at the end of the bar's row on a phone.
 */
export function ActionBarClear({ children, ...props }: ActionBarClearProps) {
  return usePart(
    actionBar,
    'clear',
    {},
    {
      title: props['aria-label'],
      ...defined(props),
      children: children ?? <span data-slot="action-bar-clear-icon" aria-hidden />,
    },
    'button',
  );
}
