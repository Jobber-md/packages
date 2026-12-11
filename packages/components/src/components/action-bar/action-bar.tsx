'use client';

import { XIcon } from 'lucide-react';
import type { ComponentProps } from 'react';

import { Button } from '#/components/button/button.js';
import type { ButtonProps } from '#/components/button/button.js';

export interface ActionBarProps extends ComponentProps<'section'> {
  /** A region of the page: "3 chosen". */
  'aria-label': string;
}

/**
 * The floating panel; its props go to the panel, the dock around it only places it.
 *
 * What to do with the chosen rows: how many, the actions, a button that lets
 * go of them. Render it after the table while something is chosen; it floats
 * over the bottom of the window until the list ends.
 *
 * ```tsx
 * {chosen.length > 0 ? (
 *   <ActionBar aria-label={`${count} chosen`}>
 *     <ActionBarCount>{count} chosen</ActionBarCount>
 *     <ActionBarActions>
 *       <Button size="sm" variant="outline" tone="neutral">…</Button>
 *       <Button size="sm" tone="danger">…</Button>
 *     </ActionBarActions>
 *     <ActionBarClear aria-label="Clear" onClick={clear} />
 *   </ActionBar>
 * ) : null}
 * ```
 */
export function ActionBar(props: ActionBarProps) {
  return (
    <div data-slot="action-bar-dock">
      <section data-slot="action-bar" {...props} />
    </div>
  );
}

/** "3 chosen": announced as it changes. */
export function ActionBarCount(props: ComponentProps<'span'>) {
  return <span data-slot="action-bar-count" aria-live="polite" {...props} />;
}

/** The buttons for the chosen rows; on a phone they take a row of their own. */
export function ActionBarActions(props: ComponentProps<'div'>) {
  return <div data-slot="action-bar-actions" {...props} />;
}

/**
 * The × that lets go of every chosen row (Escape does the same, if the page wires it). An
 * icon Button, ghost and neutral, placed by the bar's CSS as its child (action-bar.css).
 */
export function ActionBarClear({
  children,
  ...props
}: ButtonProps & {
  /** It has no text, so this is all a screen reader gets, and its tooltip. */
  'aria-label': string;
}) {
  return (
    <Button variant="ghost" tone="neutral" title={props['aria-label']} {...props}>
      {children ?? <XIcon aria-hidden />}
    </Button>
  );
}
