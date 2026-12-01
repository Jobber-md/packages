'use client';

import * as Sdk from '@ui-sdk/react/menu';
import { CheckIcon, ChevronRightIcon } from 'lucide-react';
import type { ComponentProps, ReactElement } from 'react';

import {
  disabledReasonDescribedBy,
  useDisabledReason,
} from '#/components/disabled-reason/disabled-reason.js';
import { reportingFailures } from '#/sdk/reporting-failures.js';
import { mergeClass } from '#/utils/cn.js';

import { menuStyles } from './menu.styles.js';

/*
 * On ui-sdk: the content is the popup itself, placed against its trigger and shown in the
 * browser's top layer, in place, without a portal or a positioner. Each part sets its own
 * `data-slot` (`menu-trigger`, `menu-content`, `menu-item`, …).
 *
 *   <Menu>
 *     <MenuTrigger render={<IconButton aria-label={t('more')} />}>…</MenuTrigger>
 *     <MenuContent side="bottom" align="end">
 *       <MenuLinkItem render={<Link href="/account" />}>…</MenuLinkItem>
 *       <MenuItem onClick={archive}>…</MenuItem>
 *       <MenuSeparator />
 *       <MenuItem tone="danger" onClick={remove}>…</MenuItem>
 *     </MenuContent>
 *   </Menu>
 *
 * `modal` stays ui-sdk's "pointer": a press outside only closes the menu (it doesn't reach
 * what's under it), but the page keeps scrolling, and the menu follows its trigger. Base UI
 * locked the page's scroll for a menu; a sheet (`presentation`) is modal still.
 *
 * In place, the menu is inside whatever holds its trigger: that element's descendant
 * selectors reach it, and its events bubble through it (popups.md).
 */

const styles = menuStyles();

export {
  createMenuController,
  MenuContextTrigger,
  type MenuController,
  MenuGroup,
  MenuRadioGroup,
  MenuSub as MenuSubmenu,
  MenuTrigger,
} from '@ui-sdk/react/menu';

/**
 * The menu's root. A screen reader hears `pendingAnnouncement` (ui-sdk's "Loading" by
 * default) once an item's action has been pending for a second.
 */
export function Menu(props: ComponentProps<typeof Sdk.Menu>) {
  return <Sdk.Menu {...props} />;
}

/**
 * The popup: 4px off the trigger, 8px clear of the viewport edges. Placement props (side,
 * align, sideOffset) and `className` go to it.
 */
export function MenuContent<Payload = unknown>({
  className,
  sideOffset = 4,
  collisionPadding = 8,
  ...props
}: ComponentProps<typeof Sdk.MenuContent<Payload>>) {
  return (
    <Sdk.MenuContent<Payload>
      className={mergeClass(styles.content(), className)}
      sideOffset={sideOffset}
      collisionPadding={collisionPadding}
      {...props}
    />
  );
}

export interface MenuItemProps extends Omit<
  ComponentProps<typeof Sdk.MenuItem>,
  'onClick' | 'onSelect' | 'destructive' | 'disabled' | 'className'
> {
  /** `danger` for what ends or removes something ("Sign out", "Delete"): ui-sdk's `destructive`. */
  tone?: 'neutral' | 'danger' | undefined;
  disabled?: boolean | undefined;
  className?: ComponentProps<typeof Sdk.MenuItem>['className'] | undefined;
  /**
   * Runs when the item is chosen, by the pointer or the keyboard (ui-sdk's `onSelect`). A
   * promise keeps the item pending and the menu open until it settles.
   */
  onClick?: ((event: Event) => unknown) | undefined;
}

/**
 * `tone="danger"` for a destructive item; an icon inside follows the tone. Inside a
 * `DisabledReason` it is disabled with it and described by its `DisabledReasonText`.
 */
export function MenuItem({ tone, disabled, className, onClick, ...props }: MenuItemProps) {
  const reason = useDisabledReason();

  const isDisabled = disabled || reason?.disabled;

  // Children that are a function of the item's state hold no second line to look for.
  const describedBy = disabledReasonDescribedBy(
    reason,
    typeof props.children === 'function' ? null : props.children,
  );

  return (
    <Sdk.MenuItem
      className={mergeClass(styles.item(), className)}
      {...(tone === 'danger' && { destructive: true })}
      {...(isDisabled !== undefined && { disabled: isDisabled })}
      {...(describedBy && { 'aria-describedby': describedBy })}
      {...(onClick && { onSelect: reportingFailures(onClick) })}
      {...props}
    />
  );
}

export interface MenuLinkItemProps extends MenuItemProps {
  /** The link itself: `<Link href={…} />` or `<a href={…} />`. */
  render: ReactElement<Record<string, unknown>>;
}

/** A link among the items ("Account settings"): Enter follows it like a click. */
export function MenuLinkItem(props: MenuLinkItemProps) {
  return <MenuItem {...props} />;
}

export function MenuSeparator({ className, ...props }: ComponentProps<typeof Sdk.MenuSeparator>) {
  return <Sdk.MenuSeparator className={mergeClass(styles.separator(), className)} {...props} />;
}

export function MenuGroupLabel({ className, ...props }: ComponentProps<typeof Sdk.MenuGroupLabel>) {
  return <Sdk.MenuGroupLabel className={mergeClass(styles.groupLabel(), className)} {...props} />;
}

export function MenuRadioItem({ className, ...props }: ComponentProps<typeof Sdk.MenuRadioItem>) {
  return <Sdk.MenuRadioItem className={mergeClass(styles.checkItem(), className)} {...props} />;
}

export function MenuCheckboxItem({
  className,
  ...props
}: ComponentProps<typeof Sdk.MenuCheckboxItem>) {
  return <Sdk.MenuCheckboxItem className={mergeClass(styles.checkItem(), className)} {...props} />;
}

/** The check at the end of a radio or checkbox item, while it's checked. */
export function MenuItemIndicator({
  className,
  children,
  ...props
}: ComponentProps<typeof Sdk.MenuItemIndicator>) {
  return (
    <Sdk.MenuItemIndicator className={mergeClass(styles.itemIndicator(), className)} {...props}>
      {children ?? <CheckIcon className="size-icon-sm" aria-hidden />}
    </Sdk.MenuItemIndicator>
  );
}

/** ui-sdk has one indicator for both kinds of item; the names stay for the call sites. */
export const MenuRadioItemIndicator = MenuItemIndicator;

export const MenuCheckboxItemIndicator = MenuItemIndicator;

export function MenuSubmenuTrigger({
  className,
  children,
  ...props
}: ComponentProps<typeof Sdk.MenuSubTrigger>) {
  return (
    <Sdk.MenuSubTrigger className={mergeClass(styles.submenuTrigger(), className)} {...props}>
      {(state) => (
        <>
          {typeof children === 'function' ? children(state) : children}
          <ChevronRightIcon className="ms-auto size-icon-md rtl:rotate-180" aria-hidden />
        </>
      )}
    </Sdk.MenuSubTrigger>
  );
}

/** A submenu's popup, beside its trigger: the same panel as MenuContent. */
export function MenuSubmenuContent<Payload = unknown>({
  className,
  sideOffset = 4,
  collisionPadding = 8,
  ...props
}: ComponentProps<typeof Sdk.MenuSubContent<Payload>>) {
  return (
    <Sdk.MenuSubContent<Payload>
      className={mergeClass(styles.content(), className)}
      sideOffset={sideOffset}
      collisionPadding={collisionPadding}
      {...props}
    />
  );
}
