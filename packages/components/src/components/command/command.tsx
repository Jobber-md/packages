'use client';

import * as Sdk from '@ui-sdk/react/command';
import * as SdkDialog from '@ui-sdk/react/dialog';
import type { ComponentProps } from 'react';

import { DialogBackdrop, DialogPopup } from '#/components/dialog/dialog.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { withSlot } from '#/sdk/with-slot.js';
import { cn, mergeClass } from '#/utils/cn.js';

import { commandStyles } from './command.styles.js';

const styles = commandStyles();

/**
 * The menu's dialog: `open` and `onOpenChange`, or a `controller`, as `Dialog`.
 *
 * A command menu, from parts: ui-sdk's Command inside our Dialog.
 *
 * ```tsx
 * const [menu] = useState(() => createDialogController());
 *
 * <CommandTrigger controller={menu}>…</CommandTrigger>
 * <CommandDialog controller={menu}>
 *   <CommandContent>
 *     <CommandTitle>Search</CommandTitle>
 *     <Command filter={false} query={query} onQueryChange={setQuery} status={…}>
 *       <CommandInputGroup>
 *         <SearchIcon aria-hidden />
 *         <CommandInput aria-label="Search" placeholder="Page, test or person" />
 *       </CommandInputGroup>
 *       <CommandBody>
 *         <CommandStatus>{(state) => (state.loading ? 'Searching…' : `${state.count} found`)}</CommandStatus>
 *         <CommandEmpty>Nothing found</CommandEmpty>
 *         <CommandList>
 *           {groups.map((group) => (
 *             <CommandGroup key={group.value}>
 *               <CommandGroupLabel>{group.label}</CommandGroupLabel>
 *               {group.items.map((item) => (
 *                 <CommandItem key={item.id} value={item.id} label={item.label} onSelect={() => go(item)}>
 *                   <item.icon aria-hidden />
 *                   <CommandItemText>{item.label}</CommandItemText>
 *                   <CommandItemHint>{item.hint}</CommandItemHint>
 *                   <CommandItemEnter><CornerDownLeftIcon aria-hidden /></CommandItemEnter>
 *                 </CommandItem>
 *               ))}
 *             </CommandGroup>
 *           ))}
 *         </CommandList>
 *       </CommandBody>
 *     </Command>
 *     <CommandFooter aria-hidden>
 *       <CommandFooterItem><Kbd>Esc</Kbd> close</CommandFooterItem>
 *     </CommandFooter>
 *   </CommandContent>
 * </CommandDialog>
 * ```
 *
 * `query` is the search text; ui-sdk's `value` is the highlighted command. The first command
 * is highlighted, so Enter runs it; Escape clears the search, then closes the dialog. While
 * the dialog is open the page's shortcuts pause; one of the menu's own takes
 * `useShortcut(keys, fn, { layer: ref })` with a ref inside it.
 */
export { Dialog as CommandDialog } from '#/components/dialog/dialog.js';

export {
  createCommandController,
  CommandItemIcon,
  CommandPage,
  CommandShortcut,
} from '@ui-sdk/react/command';
export type { CommandController } from '@ui-sdk/react/command';

/**
 * The dialog's backdrop and popup, near the top of the screen. The popup is ui-sdk's
 * dialog content, so its `data-slot` stays `dialog-content`.
 */
export function CommandContent({ className, ...props }: ComponentProps<typeof DialogPopup>) {
  return (
    <>
      <DialogBackdrop />
      <DialogPopup className={mergeClass(styles.popup(), className)} {...props} />
    </>
  );
}

/**
 * The dialog's name, as a dialog needs one: read by screen readers, hidden on screen (the
 * field heads the menu). A class can show it.
 */
export function CommandTitle({
  className,
  render,
  ...props
}: ComponentProps<typeof SdkDialog.DialogTitle>) {
  return (
    <SdkDialog.DialogTitle
      className={mergeClass(styles.title(), className)}
      {...props}
      // A slot of its own, not the dialog's: dialog.css draws `dialog-title` as a heading.
      render={withSlot('command-title', 'h2', render)}
    />
  );
}

/**
 * The field over an always-open list. `filter={false}` where the app filters (a search on
 * the server), the fuzzy filter otherwise. A screen reader hears the result count after
 * typing pauses (`announcement`, ui-sdk's "3 results" by default) when no CommandStatus is
 * rendered, and `pendingAnnouncement` while a command's action runs.
 */
export function Command({ className, ...props }: Loose<ComponentProps<typeof Sdk.Command>>) {
  return <Sdk.Command className={mergeClass(styles.root(), className)} {...defined(props)} />;
}

/** The field's row at the top: an icon, then `CommandInput`. */
export function CommandInputGroup({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="command-input-group"
      className={cn(styles.inputGroup(), className)}
      {...props}
    />
  );
}

export function CommandInput({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.CommandInput>>) {
  return <Sdk.CommandInput className={mergeClass(styles.input(), className)} {...defined(props)} />;
}

/** What scrolls under the field: the status, the empty text and the list. */
export function CommandBody({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="command-body" className={cn(styles.body(), className)} {...props} />;
}

/**
 * A polite live region: seen while loading (Command's `status="loading"`), the rest only
 * read by screen readers ("5 results"), usually a function of its state. Rendered, it
 * takes the place of Command's `announcement`. Hidden while empty.
 */
export function CommandStatus({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.CommandStatus>>) {
  return (
    <Sdk.CommandStatus className={mergeClass(styles.status(), className)} {...defined(props)} />
  );
}

/** Shown while nothing is found. */
export function CommandEmpty({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.CommandEmpty>>) {
  return <Sdk.CommandEmpty className={mergeClass(styles.empty(), className)} {...defined(props)} />;
}

/** The listbox: groups and commands, mapped from the data at the call site. */
export function CommandList({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.CommandList>>) {
  return <Sdk.CommandList className={mergeClass(styles.list(), className)} {...defined(props)} />;
}

/** A group of commands; it hides while none of them matches the search. */
export function CommandGroup({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.CommandGroup>>) {
  return <Sdk.CommandGroup className={mergeClass(styles.group(), className)} {...defined(props)} />;
}

export function CommandGroupLabel({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.CommandGroupLabel>>) {
  return (
    <Sdk.CommandGroupLabel
      className={mergeClass(styles.groupLabel(), className)}
      {...defined(props)}
    />
  );
}

/**
 * One command: an icon, `CommandItemText`, maybe `CommandItemHint` and `CommandItemEnter`.
 * `value` identifies it, `label` is what the search matches when the content isn't plain
 * text, `onSelect` (or Command's `onAction`) runs it on a click, Enter or its shortcut.
 */
export function CommandItem({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.CommandItem>>) {
  return <Sdk.CommandItem className={mergeClass(styles.item(), className)} {...defined(props)} />;
}

/** The command's name, with what the search matched marked. */
export function CommandItemText({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.CommandItemText>>) {
  return (
    <Sdk.CommandItemText className={mergeClass(styles.itemText(), className)} {...defined(props)} />
  );
}

/** Where the result is or what it is, after its name: a section, a status. */
export function CommandItemHint({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span data-slot="command-item-hint" className={cn(styles.itemHint(), className)} {...props} />
  );
}

/** At the end of the highlighted item: Enter opens it. Decorative. */
export function CommandItemEnter({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span
      data-slot="command-item-enter"
      aria-hidden
      className={cn(styles.itemEnter(), className)}
      {...props}
    />
  );
}

/** The keys at the bottom: move, open, close. Hidden on a phone. */
export function CommandFooter({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="command-footer" className={cn(styles.footer(), className)} {...props} />;
}

/** One key and what it does: `<Kbd>Esc</Kbd> close`. */
export function CommandFooterItem({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span
      data-slot="command-footer-item"
      className={cn(styles.footerItem(), className)}
      {...props}
    />
  );
}
