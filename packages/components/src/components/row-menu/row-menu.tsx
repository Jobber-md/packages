'use client';

import { EllipsisIcon } from 'lucide-react';
import type { ComponentProps, ReactElement, ReactNode } from 'react';

import { IconButton } from '#/components/icon-button/icon-button.js';
import type { IconButtonProps } from '#/components/icon-button/icon-button.js';
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuLinkItem,
  MenuSeparator,
  MenuTrigger,
} from '#/components/menu/menu.js';
import { cn } from '#/utils/cn.js';

import { rowMenuStyles } from './row-menu.styles.js';

/*
 * The ⋯ of a row, or of a list's bar: a menu under the button, and on a small touch
 * screen a bottom sheet, from the same parts. Items that take the row away go last,
 * after a separator, in `tone="danger"` where they can't be undone.
 *
 *   <RowMenu>
 *     <RowMenuTrigger aria-label={t('more', { title })} />
 *     <RowMenuContent>
 *       <RowMenuTitle>{title}</RowMenuTitle>            // the sheet's heading only
 *       <RowMenuLinkItem render={<Link href={…} />}>…</RowMenuLinkItem>
 *       <RowMenuItem onClick={archive}>…</RowMenuItem>
 *       <RowMenuSeparator />
 *       <RowMenuItem tone="danger" onClick={remove}>…</RowMenuItem>
 *     </RowMenuContent>
 *   </RowMenu>
 *
 * One ui-sdk menu with `presentation="auto"`: it decides each time it opens whether to
 * present as a sheet (a small touch screen, not a width), and the server renders the
 * menu. Nothing about the screen is read during render, so nothing changes at hydration.
 */

export interface RowMenuProps {
  open?: boolean | undefined;
  defaultOpen?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
  children?: ReactNode | undefined;
}

export function RowMenu({ open, defaultOpen, onOpenChange, children }: RowMenuProps) {
  return (
    <Menu
      presentation="auto"
      {...(open !== undefined && { open })}
      {...(defaultOpen !== undefined && { defaultOpen })}
      {...(onOpenChange && { onOpenChange: (next: boolean) => onOpenChange(next) })}
    >
      {children}
    </Menu>
  );
}

/**
 * The ⋯ button: ghost and `sm` by default, 32px, so a table's row stays 56px (12px around it);
 * `variant="outline" size="md"` beside a list's main button, as tall as it.
 */
// Children plain (not a function of the button's state): they go to the menu's trigger.
export function RowMenuTrigger({
  size = 'sm',
  children,
  ...props
}: IconButtonProps & { children?: ReactNode | undefined }) {
  return (
    <MenuTrigger render={<IconButton size={size} {...props} />}>
      {children ?? <EllipsisIcon aria-hidden />}
    </MenuTrigger>
  );
}

export interface RowMenuContentProps {
  /** The menu's alignment to its button; `end` keeps it inside the table. */
  align?: 'start' | 'center' | 'end' | undefined;
  /** The popup's (or the sheet's) classes. */
  className?: string | undefined;
  children?: ReactNode | undefined;
}

export function RowMenuContent({ align = 'end', className, children }: RowMenuContentProps) {
  return (
    <MenuContent side="bottom" align={align} {...(className !== undefined && { className })}>
      {children}
    </MenuContent>
  );
}

/**
 * The sheet's heading (the row's name); the menu under the button has none. Screen
 * readers skip it: the trigger that names the menu says the row already.
 */
export function RowMenuTitle({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      aria-hidden
      data-slot="row-menu-title"
      className={cn(rowMenuStyles().sheetTitle(), className)}
      {...props}
    />
  );
}

export interface RowMenuItemProps {
  tone?: 'neutral' | 'danger' | undefined;
  disabled?: boolean | undefined;
  /** Runs when it's chosen; a promise keeps the item pending and the menu open until it settles. */
  onClick?: (() => unknown) | undefined;
  className?: string | undefined;
  /**
   * What it does, in a sentence, for an item that emails people or can't be undone: ui-sdk's
   * agent bridge won't choose it without the person.
   */
  'data-agent-confirm'?: string | undefined;
  children?: ReactNode | undefined;
}

/**
 * An action; the menu or the sheet closes as it runs. Inside a `DisabledReason` it is
 * disabled with it, its `DisabledReasonText` the second line and its description.
 */
export function RowMenuItem({
  tone,
  disabled,
  onClick,
  className,
  'data-agent-confirm': agentConfirm,
  children,
}: RowMenuItemProps) {
  return (
    <MenuItem
      tone={tone}
      disabled={disabled}
      onClick={onClick}
      className={className}
      {...(agentConfirm !== undefined && { 'data-agent-confirm': agentConfirm })}
    >
      {children}
    </MenuItem>
  );
}

export interface RowMenuLinkItemProps {
  /** The link itself: `<Link href={…} />`. */
  render: ReactElement<Record<string, unknown>>;
  tone?: 'neutral' | 'danger' | undefined;
  className?: string | undefined;
  children?: ReactNode | undefined;
}

/** A link among the actions ("Open"). */
export function RowMenuLinkItem({ render, tone, className, children }: RowMenuLinkItemProps) {
  return (
    <MenuLinkItem render={render} tone={tone} className={className}>
      {children}
    </MenuLinkItem>
  );
}

/** Before the items that take the row away. */
export function RowMenuSeparator({ className }: { className?: string | undefined }) {
  return <MenuSeparator {...(className !== undefined && { className })} />;
}
