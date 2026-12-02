'use client';

import { XIcon } from 'lucide-react';
import type { ComponentProps } from 'react';

import { IconButton } from '#/components/icon-button/icon-button.js';
import type { IconButtonProps } from '#/components/icon-button/icon-button.js';
import { cn, mergeClass } from '#/utils/cn.js';

import { actionBarStyles } from './action-bar.styles.js';

/*
 * What to do with the chosen rows: how many, the actions, a button that lets
 * go of them. Render it after the table while something is chosen; it floats
 * over the bottom of the window until the list ends.
 *
 *   {chosen.length > 0 ? (
 *     <ActionBar aria-label={t('chosen', { count })}>
 *       <ActionBarCount>{t('chosen', { count })}</ActionBarCount>
 *       <ActionBarActions>
 *         <Button size="sm" variant="outline" tone="neutral">…</Button>
 *         <Button size="sm" tone="danger">…</Button>
 *       </ActionBarActions>
 *       <ActionBarClear aria-label={t('clear')} onClick={clear} />
 *     </ActionBar>
 *   ) : null}
 */

const styles = actionBarStyles();

export interface ActionBarProps extends ComponentProps<'section'> {
  /** A region of the page: "3 chosen". */
  'aria-label': string;
}

/** The floating panel; its props go to the panel, the dock around it only places it. */
export function ActionBar({ className, ...props }: ActionBarProps) {
  return (
    <div data-slot="action-bar-dock" className={styles.dock()}>
      <section data-slot="action-bar" className={cn(styles.root(), className)} {...props} />
    </div>
  );
}

/** "3 chosen": announced as it changes. */
export function ActionBarCount({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span
      data-slot="action-bar-count"
      aria-live="polite"
      className={cn(styles.count(), className)}
      {...props}
    />
  );
}

/** The buttons for the chosen rows; on a phone they take a row of their own. */
export function ActionBarActions({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div data-slot="action-bar-actions" className={cn(styles.actions(), className)} {...props} />
  );
}

/** The × that lets go of every chosen row (Escape does the same, if the page wires it). */
export function ActionBarClear({ className, children, ...props }: IconButtonProps) {
  return (
    <IconButton
      title={props['aria-label']}
      className={mergeClass(styles.clear(), className)}
      {...props}
    >
      {children ?? <XIcon aria-hidden />}
    </IconButton>
  );
}
