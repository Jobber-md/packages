import {
  anchoredMotion,
  anchoredOutOfFlow,
  inPlacePopup,
  listGroupLabel,
  listItem,
  popupSurface,
} from '#/styles/recipes.js';
import { tv } from '#/utils/tv.js';

/*
 * The prototype's `.menu-popup` and `.menu-item`: a raised panel with 8px of
 * room inside, 32px rows. A radio or checkbox item shows its check at the end
 * of the row (the language menu); the item keeps room for it so the label never
 * runs under the check.
 *
 * A menu with `presentation` (RowMenu's "auto") can open as a bottom sheet
 * instead: `data-presentation="sheet"` on the content. ui-sdk places the sheet and
 * slides it (and fades it with reduced motion), so the sheet drops our scale and
 * fade; it spans the screen's width, takes the sheet's corners, shadow and room,
 * and its rows are tap targets.
 */

const checkIndicator = 'absolute end-2 flex size-icon-md items-center justify-center';

/** The same surface as a sheet. */
const sheet = [
  'data-[presentation=sheet]:w-full data-[presentation=sheet]:max-w-none data-[presentation=sheet]:min-w-0',
  'data-[presentation=sheet]:max-h-sheet data-[presentation=sheet]:border-0 data-[presentation=sheet]:shadow-sheet',
  'data-[presentation=sheet]:rounded-t-xl data-[presentation=sheet]:rounded-b-none',
  // The bottom padding keeps the last row clear of the phone's home indicator.
  'data-[presentation=sheet]:px-4 data-[presentation=sheet]:pt-4 data-[presentation=sheet]:pb-[max(env(safe-area-inset-bottom),--spacing(4))]',
  'data-[presentation=sheet]:data-starting-style:scale-100 data-[presentation=sheet]:data-starting-style:opacity-100',
  'data-[presentation=sheet]:data-ending-style:scale-100 data-[presentation=sheet]:data-ending-style:opacity-100',
  'data-[presentation=sheet]:[&_[role^=menuitem]]:min-h-tap',
  // A reason (DisabledReasonText) wraps at the sheet's width, not at the menu's 18rem.
  'data-[presentation=sheet]:[&_[role^=menuitem]]:max-w-none',
  'data-[presentation=sheet]:[&_[role=separator]]:-mx-4',
  // What the page dims to behind the sheet.
  '[--sheet-backdrop:var(--backdrop)]',
];

// An item disabled with its reason (DisabledReasonText) on a second line: not faded, so
// the reason stays readable, and greyed instead, whatever its tone. Written out whole:
// Tailwind finds only literal class names.
const withReason = [
  'has-data-[slot=disabled-reason-text]:max-w-72 has-data-[slot=disabled-reason-text]:flex-wrap has-data-[slot=disabled-reason-text]:gap-y-0.5 has-data-[slot=disabled-reason-text]:py-1.5',
  'data-disabled:has-data-[slot=disabled-reason-text]:opacity-100',
];

const reasonedTone =
  'data-disabled:has-data-[slot=disabled-reason-text]:text-neutral-muted data-disabled:has-data-[slot=disabled-reason-text]:[&_svg]:text-neutral-subtle';

export const menuStyles = tv({
  slots: {
    // ui-sdk sets --available-height and --available-width on the content itself.
    // Scrolls inside the space left by the viewport.
    content: [
      popupSurface,
      inPlacePopup,
      anchoredOutOfFlow,
      anchoredMotion,
      'max-h-(--available-height) max-w-(--available-width) min-w-48 overflow-y-auto p-2 [--ui-popup-p:--spacing(2)]',
      sheet,
    ],
    // ui-sdk marks a destructive item with `data-destructive`: text and icon both.
    // Pending: its action returned a promise that hasn't settled.
    item: [
      listItem,
      'data-destructive:text-danger data-pending:cursor-progress data-destructive:[&_svg]:text-danger',
      withReason,
      reasonedTone,
    ],
    // Reaches the popup's edges, as `.menu-sep` does: the popup has p-2.
    separator: '-mx-2 my-2 border-t border-neutral',
    groupLabel: listGroupLabel,
    checkItem: [listItem, 'pe-8'],
    itemIndicator: checkIndicator,
    submenuTrigger: [listItem, 'data-open:bg-neutral-subtle'],
  },
});
