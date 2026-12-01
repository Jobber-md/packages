import { tv } from '#/utils/tv.js';

/*
 * A row's ⋯ (and the ⋯ over a list): a menu under the button, a bottom sheet on a small
 * touch screen, the same items in both. The sheet's look is the menu's own
 * (menu.styles.ts, `data-presentation="sheet"`); only its title is the row menu's.
 */
export const rowMenuStyles = tv({
  slots: {
    // The row's name, quiet: the actions are what the sheet is for. Only in the sheet.
    sheetTitle: [
      'hidden truncate px-2 pb-2 text-sm font-medium text-neutral-muted',
      '[[data-presentation=sheet]_&]:block',
    ],
  },
});
