'use client';

import * as Headless from '@ui-sdk/react/menu';
import { useId } from 'react';
import type { ComponentProps, ReactElement, ReactNode } from 'react';

import { withLook } from '#/sdk/look.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { reportingFailures } from '#/sdk/reporting-failures.js';
import { withSlot } from '#/sdk/with-slot.js';
import type { Look } from '#/variants/variant-of.js';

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
 *   <MenuTrigger render={<Button variant="ghost" tone="neutral" aria-label="More" />}>…</MenuTrigger>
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
 * on a small touch screen, under a ghost `sm` icon Button (32px, so the row stays 56px) and
 * aligned to its end, so it stays inside the table. The sheet's heading is the row's name,
 * a MenuSheetTitle; items that take the row away go last, after a separator, `danger`
 * where they can't be undone:
 *
 * ```tsx
 * <Menu presentation="auto">
 *   <MenuTrigger
 *     render={<Button variant="ghost" tone="neutral" size="sm" aria-label={`Actions for ${title}`} />}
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
export function Menu(props: Loose<ComponentProps<typeof Headless.Menu>>) {
  return <Headless.Menu {...defined(props)} />;
}

/**
 * The popup: 4px off the trigger, 8px clear of the viewport edges. Placement props (side,
 * align, sideOffset) and `className` go to it. Its look is the app's CSS, by the slots of
 * ui-sdk's parts, so a `className` of the app's sits above it.
 */
export function MenuContent<Payload = unknown>({
  sideOffset = 4,
  collisionPadding = 8,
  ...props
}: Loose<ComponentProps<typeof Headless.MenuContent<Payload>>> & Look<'menu-content'>) {
  return (
    <Headless.MenuContent<Payload>
      sideOffset={sideOffset}
      collisionPadding={collisionPadding}
      {...defined(withLook('menu-content', props))}
    />
  );
}

export interface MenuItemProps extends Omit<
  Loose<ComponentProps<typeof Headless.MenuItem>>,
  'onClick' | 'onSelect' | 'destructive'
> {
  /** `danger` for what ends or removes something ("Sign out", "Delete"): ui-sdk's `destructive`. */
  tone?: 'neutral' | 'danger' | undefined;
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
  onClick,
  children,
  ...props
}: MenuItemProps) {
  const reasonId = useId();

  const reason = disabled && disabledReason !== undefined && disabledReason !== null && (
    // Hidden from the name: the item's aria-describedby reads it as the description.
    <span data-slot="menu-item-reason" id={reasonId} aria-hidden>
      {disabledReason}
    </span>
  );

  return (
    <Headless.MenuItem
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
    </Headless.MenuItem>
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
export function MenuSheetTitle(props: ComponentProps<'div'>) {
  return <div aria-hidden data-slot="menu-sheet-title" {...props} />;
}

export function MenuSeparator(props: Loose<ComponentProps<typeof Headless.MenuSeparator>>) {
  return <Headless.MenuSeparator {...defined(props)} />;
}

export function MenuGroupLabel(props: Loose<ComponentProps<typeof Headless.MenuGroupLabel>>) {
  return <Headless.MenuGroupLabel {...defined(props)} />;
}

export function MenuRadioItem(props: Loose<ComponentProps<typeof Headless.MenuRadioItem>>) {
  return <Headless.MenuRadioItem {...defined(props)} />;
}

type HeadlessMenuCheckboxItemProps = ComponentProps<typeof Headless.MenuCheckboxItem>;

export type MenuCheckboxItemProps = Loose<Omit<HeadlessMenuCheckboxItemProps, 'value'>> & {
  /** Names the item among the menu's; made up when left out, as an item with its own `checked` needs none. */
  value?: string | undefined;
};

/** An item turned on and off: `checked` with `onCheckedChange`, or `defaultChecked`. */
export function MenuCheckboxItem({ value, ...props }: MenuCheckboxItemProps) {
  const id = useId();

  return <Headless.MenuCheckboxItem {...defined(props)} value={value ?? id} />;
}

/**
 * The check at the end of a radio or checkbox item, while it's checked: an empty
 * `menu-item-indicator-icon`, which the app's CSS draws, or the children given.
 */
export function MenuItemIndicator({
  children,
  ...props
}: Loose<ComponentProps<typeof Headless.MenuItemIndicator>>) {
  return (
    <Headless.MenuItemIndicator {...defined(props)}>
      {children ?? <span data-slot="menu-item-indicator-icon" aria-hidden />}
    </Headless.MenuItemIndicator>
  );
}

/** ui-sdk has one indicator for both kinds of item; the names stay for the call sites. */
export const MenuRadioItemIndicator = MenuItemIndicator;

export const MenuCheckboxItemIndicator = MenuItemIndicator;

/**
 * A submenu's trigger, an item that opens it. Its `data-slot` is ours, `menu-submenu-trigger`:
 * ui-sdk's `menu-trigger` is the menu's own trigger's too, and a menubar's. Its chevron is the app's CSS,
 * on an empty `menu-submenu-icon`.
 */
export function MenuSubmenuTrigger({
  children,
  render,
  ...props
}: Loose<ComponentProps<typeof Headless.MenuSubTrigger>>) {
  return (
    <Headless.MenuSubTrigger
      {...defined(props)}
      render={withSlot('menu-submenu-trigger', 'div', render)}
    >
      {(state) => (
        <>
          {typeof children === 'function' ? children(state) : children}
          <span data-slot="menu-submenu-icon" aria-hidden />
        </>
      )}
    </Headless.MenuSubTrigger>
  );
}

/** A submenu's popup, beside its trigger: the same panel as MenuContent. */
export function MenuSubmenuContent<Payload = unknown>({
  sideOffset = 4,
  collisionPadding = 8,
  ...props
}: Loose<ComponentProps<typeof Headless.MenuSubContent<Payload>>> & Look<'menu-content'>) {
  return (
    <Headless.MenuSubContent<Payload>
      sideOffset={sideOffset}
      collisionPadding={collisionPadding}
      {...defined(withLook('menu-content', props))}
    />
  );
}
