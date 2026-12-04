/*
 * Keyboard shortcuts, from ui-sdk: one key listener for the page, which every component
 * and the apps register into. A modal popup of ui-sdk's (a dialog, the command menu, a
 * drawer) pauses the page's shortcuts while it's open; a shortcut with `layer` belongs to a
 * popup instead. Keys are `+`-separated, `mod` is Command on Apple platforms and Control
 * elsewhere; a matched key press is already `preventDefault()`ed, so Mod+S doesn't open
 * the browser's "Save page". Plain keys don't run while typing in a field, ones with
 * Command, Control or Option do (`allowInInput` for the rest).
 *
 *   useShortcut('mod+k', open, { when: () => !taking, description: t('search') });
 *   const hint = useShortcutHint('mod+k'); // hint.text "⌘K" / "Ctrl+K", hint.ariaKeyshortcuts
 *   shortcuts.list(); // what can be pressed now, for a help screen
 */
export {
  ariaKeyshortcuts,
  formatShortcut,
  shortcuts,
  useShortcut,
  useShortcutHint,
} from '@ui-sdk/react/shortcuts';
export type { ShortcutHandler, ShortcutInfo, UseShortcutOptions } from '@ui-sdk/react/shortcuts';
