'use client';

import * as Sdk from '@ui-sdk/react/menu';
import { CheckIcon, ChevronRightIcon } from 'lucide-react';
import { useId } from 'react';
import type { ComponentProps, ReactElement, ReactNode } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { reportingFailures } from '#/sdk/reporting-failures.js';
import { cn, mergeClass } from '#/utils/cn.js';

import { menuStyles } from './menu.styles.js';

const styles = menuStyles();

export {
  createMenuController,
  MenuContextTrigger,
  MenuGroup,
  MenuRadioGroup,
  MenuSub as MenuSubmenu,
  MenuTrigger,
} from '@ui-sdk/react/menu';
export type { MenuController } from '@ui-sdk/react/menu';

/**
 * The menu's root. A screen reader hears `pendingAnnouncement` (ui-sdk's "Loading" by
 * default) once an item's action has been pending for a second.
 *
 * On ui-sdk: the content is the popup itself, placed against its trigger and shown in the
 * browser's top layer, in place, without a portal or a positioner. Each part sets its own
 * `data-slot` (`menu-trigger`, `menu-content`, `menu-item`, …).
 *
 * ```tsx
 * <Menu>
 *   <MenuTrigger render={<IconButton aria-label="More" />}>…</MenuTrigger>
 *   <MenuContent side="bottom" align="end">
 *     <MenuLinkItem render={<Link href="/account" />}>…</MenuLinkItem>
 *     <MenuItem onClick={archive}>…</MenuItem>
 *     <MenuSeparator />
 *     <MenuItem tone="danger" onClick={remove}>…</MenuItem>
 *   </MenuContent>
 * </Menu>
 * ```
 *
 * A row's ⋯ (a table's, a list's) is this menu with `presentation="auto"`, a bottom sheet
 * on a small touch screen, under a ghost `sm` IconButton (32px, so the row stays 56px) and
 * aligned to its end, so it stays inside the table. The sheet's heading is the row's name,
 * a MenuSheetTitle; items that take the row away go last, after a separator, `danger`
 * where they can't be undone:
 *
 * ```tsx
 * <Menu presentation="auto">
 *   <MenuTrigger
 *     render={<IconButton variant="ghost" tone="neutral" size="sm" aria-label={`Actions for ${title}`} />}
 *   >
 *     <EllipsisIcon aria-hidden />
 *   </MenuTrigger>
 *   <MenuContent side="bottom" align="end">
 *     <MenuSheetTitle>{title}</MenuSheetTitle>
 *     <MenuItem onClick={edit}>…</MenuItem>
 *     <MenuSeparator />
 *     <MenuItem tone="danger" onClick={remove}>…</MenuItem>
 *   </MenuContent>
 * </Menu>
 * ```
 *
 * `modal` stays ui-sdk's "pointer": a press outside only closes the menu (it doesn't reach
 * what's under it), but the page keeps scrolling, and the menu follows its trigger. Base UI
 * locked the page's scroll for a menu; a sheet (`presentation`) is modal still.
 *
 * In place, the menu is inside whatever holds its trigger: that element's descendant
 * selectors reach it, and its events bubble through it (popups.md).
 */
export function Menu(props: Loose<ComponentProps<typeof Sdk.Menu>>) {
  return <Sdk.Menu {...defined(props)} />;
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
      {...defined(props)}
    />
  );
}

export interface MenuItemProps extends Omit<
  Loose<ComponentProps<typeof Sdk.MenuItem>>,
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
  /**
   * Why the item can't run now and what to do, while it is `disabled`: its second line,
   * which a touch screen shows too and which doesn't cover the next items, as a tooltip
   * would. The item reads it as its description, after its name ("Delete", then why not).
   */
  disabledReason?: ReactNode | undefined;
}

/**
 * `tone="danger"` for a destructive item; an icon inside follows the tone. Disabled with a
 * `disabledReason`, it says why on a second line:
 *
 * ```tsx
 * <MenuItem tone="danger" disabled={!removable} disabledReason="5 people have this role. Give them another one first." onClick={remove}>
 *   <Trash2Icon aria-hidden />
 *   Delete
 * </MenuItem>
 * ```
 */
export function MenuItem({
  tone,
  disabled,
  disabledReason,
  className,
  onClick,
  children,
  ...props
}: MenuItemProps) {
  const reasonId = useId();

  const reason = disabled && disabledReason !== undefined && disabledReason !== null && (
    // Hidden from the name: the item's aria-describedby reads it as the description.
    <span data-slot="menu-item-reason" id={reasonId} aria-hidden className={styles.reason()}>
      {disabledReason}
    </span>
  );

  return (
    <Sdk.MenuItem
      className={mergeClass(styles.item(), className)}
      {...(tone === 'danger' && { destructive: true })}
      {...(disabled !== undefined && { disabled })}
      {...(reason && { 'aria-describedby': reasonId })}
      {...(onClick && { onSelect: reportingFailures(onClick) })}
      {...defined(props)}
    >
      {typeof children === 'function' ? (
        (state: Parameters<typeof children>[0]) => (
          <>
            {children(state)}
            {reason}
          </>
        )
      ) : (
        <>
          {children}
          {reason}
        </>
      )}
    </Sdk.MenuItem>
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

/**
 * The sheet's heading, when the menu opens as one (`presentation`): what it is about, a
 * row's name. The menu under its button has none. Screen readers skip it: the trigger that
 * names the menu says it already.
 */
export function MenuSheetTitle({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      aria-hidden
      data-slot="menu-sheet-title"
      className={cn(styles.sheetTitle(), className)}
      {...props}
    />
  );
}

export function MenuSeparator({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.MenuSeparator>>) {
  return (
    <Sdk.MenuSeparator className={mergeClass(styles.separator(), className)} {...defined(props)} />
  );
}

export function MenuGroupLabel({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.MenuGroupLabel>>) {
  return (
    <Sdk.MenuGroupLabel
      className={mergeClass(styles.groupLabel(), className)}
      {...defined(props)}
    />
  );
}

export function MenuRadioItem({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.MenuRadioItem>>) {
  return (
    <Sdk.MenuRadioItem className={mergeClass(styles.checkItem(), className)} {...defined(props)} />
  );
}

export function MenuCheckboxItem({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.MenuCheckboxItem>>) {
  return (
    <Sdk.MenuCheckboxItem
      className={mergeClass(styles.checkItem(), className)}
      {...defined(props)}
    />
  );
}

/** The check at the end of a radio or checkbox item, while it's checked. */
export function MenuItemIndicator({
  className,
  children,
  ...props
}: Loose<ComponentProps<typeof Sdk.MenuItemIndicator>>) {
  return (
    <Sdk.MenuItemIndicator
      className={mergeClass(styles.itemIndicator(), className)}
      {...defined(props)}
    >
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
}: Loose<ComponentProps<typeof Sdk.MenuSubTrigger>>) {
  return (
    <Sdk.MenuSubTrigger
      className={mergeClass(styles.submenuTrigger(), className)}
      {...defined(props)}
    >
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
      {...defined(props)}
    />
  );
}
