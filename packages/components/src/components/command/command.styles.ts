import { controlText, listItem } from '#/styles/recipes.js';
import { tv } from '#/utils/tv.js';

/**
 * The command menu: a modal near the top with a field, what it finds in
 * groups, and the keys at the bottom (the button that opens it: `command-trigger`). ui-sdk's Command
 * inside our Dialog (ui-sdk); each ui-sdk part sets its own `data-slot` (`command`,
 * `command-input`, `command-item`, …).
 */
export const commandStyles = tv({
  slots: {
    // Not centred: it opens near the top, where the eye is, and grows down as it finds more.
    // `overflow-hidden` for the corners: nothing inside renders a popup into it.
    popup: 'mt-4 mb-auto max-w-160 overflow-hidden md:mt-[12dvh]',
    // The dialog's name for screen readers: the field is what the eye reads as its head.
    title: 'sr-only',
    // The field and what scrolls under it, between the popup's edges.
    root: 'flex min-h-0 flex-col',
    // The field is the popup's head: no frame of its own, a line under it.
    inputGroup: [
      'flex h-tap w-full min-w-0 items-center gap-3 border-b border-neutral px-4',
      "[&_svg]:shrink-0 [&_svg]:text-neutral-subtle [&_svg:not([class*='size-'])]:size-icon-md",
    ],
    input: [
      'h-full w-full min-w-0 flex-1 bg-transparent text-neutral outline-none placeholder:text-neutral-subtle',
      controlText,
    ],
    // What scrolls: the status, the empty text and the list.
    // The list's room, as a menu's: --popup-padding where a project sets one.
    body: 'max-h-100 overflow-y-auto p-(--ui-popup-p) [--ui-popup-p:var(--popup-padding,calc(--spacing(2)*var(--density)))]',
    // Seen while loading ("Searching…"); the rest (how many were found) is for screen readers.
    status: 'px-2 py-1.5 text-sm text-neutral-muted not-data-loading:sr-only empty:hidden',
    empty: 'px-2 py-6 text-center text-md text-neutral-muted empty:hidden',
    list: 'outline-none',
    group: 'not-first:mt-2',
    groupLabel: 'px-2 pt-2 pb-1 text-xs font-medium text-neutral-muted',
    item: [
      listItem,
      'group/command-item min-h-control-lg max-md:min-h-tap [&_svg]:text-neutral-muted',
    ],
    // What matched the search is marked: bolder, not the browser's yellow.
    itemText:
      'min-w-0 truncate [&_mark]:bg-transparent [&_mark]:font-semibold [&_mark]:text-inherit',
    // Where it is or what it is: a section, a status, a department.
    itemHint: 'min-w-0 flex-1 truncate text-neutral-muted',
    // A phone has no Enter to press: the mark is for a keyboard.
    itemEnter: [
      'ms-auto flex shrink-0 items-center opacity-0 group-data-highlighted/command-item:opacity-100 max-md:hidden',
      "[&_svg:not([class*='size-'])]:size-icon-sm",
    ],
    // The keys; a phone has no arrows to press, so the list takes the room.
    footer:
      'flex flex-wrap gap-x-5 gap-y-1 border-t border-neutral px-4 py-2 text-xs text-neutral-muted max-md:hidden',
    footerItem: 'inline-flex items-center gap-1',
  },
});
