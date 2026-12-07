import {
  anchoredMotion,
  anchoredOutOfFlow,
  control,
  controlSize,
  controlText,
  fieldLabel,
  inPlacePopup,
  listGroupLabel,
  listItem,
  listSeparator,
  popupSurface,
  sheetPresentation,
} from '#/styles/recipes.js';
import { tv } from '#/utils/tv.js';

/*
 * A trigger with a value and a clear button beside it: the × stands before the chevron,
 * which stays at the end. The × lies over the trigger (a button can't hold another), so
 * the chevron makes room for it, the ×'s size (6) and the gap after it (2), and the text
 * truncates before both. ui-sdk renders the × only while something is chosen, with
 * data-disabled while the select is disabled or read-only, where the chevron stands alone.
 */
const roomForClear =
  'group-has-[[data-slot=select-clear]:not([data-disabled])]/select:ms-[calc(--spacing(6)+--spacing(2))]';

export const selectStyles = tv({
  slots: {
    label: fieldLabel,
    trigger: [
      control,
      'inline-flex cursor-default items-center justify-between gap-2 text-start',
      'data-open:border-focus',
      // A tap within 44px on a touch screen: a list's filter or its page size.
      'tap-target relative',
    ],
    value: 'truncate data-placeholder:text-neutral-muted',
    // The null option ("All …", "Not set") reads as the placeholder did on Base UI.
    valueNone: 'text-neutral-muted',
    icon: [
      "flex shrink-0 text-neutral-subtle [&_svg:not([class*='size-'])]:size-icon-sm",
      roomForClear,
    ],
    // Holds a trigger and its clear button; the caller sizes it as it would the trigger.
    triggerGroup: 'group/select relative inline-flex min-w-0',
    // Before the chevron: the trigger's end padding (3), the chevron, the gap (2). On a
    // touch screen it takes taps 44px around it, over the trigger's own.
    clear: [
      'absolute inset-y-0 end-[calc(--spacing(5)+var(--size-icon-sm))] my-auto flex size-6 items-center justify-center rounded-sm text-neutral-muted',
      'tap-target',
      'transition-[background-color,color] duration-fast ease-out hover:bg-neutral-subtle-hover hover:text-neutral',
      "[&_svg:not([class*='size-'])]:size-icon-sm",
      'data-disabled:hidden',
      'focus-ring',
    ],
    // ui-sdk sets --available-height and --anchor-width on the content itself. A column, so
    // a <SelectList> under a <SelectInput> shrinks to fit and scrolls; without one the
    // content scrolls itself.
    content: [
      popupSurface,
      inPlacePopup,
      anchoredOutOfFlow,
      anchoredMotion,
      'flex max-h-(--available-height) min-w-(--anchor-width) flex-col overflow-y-auto p-(--ui-popup-p) [--ui-popup-p:var(--popup-padding,calc(--spacing(1)*var(--density)))]',
      sheetPresentation,
    ],
    list: 'min-h-0 overflow-y-auto outline-none',
    // A search over the list: the content's full width, a line under it, and it stays put
    // while the list under it scrolls.
    search: [
      '-mx-(--ui-popup-p) -mt-(--ui-popup-p) mb-(--ui-popup-p) flex shrink-0 items-center gap-2 border-b border-neutral px-3',
      "[&>svg]:shrink-0 [&>svg]:text-neutral-subtle [&>svg:not([class*='size-'])]:size-icon-sm",
    ],
    searchInput: [
      controlText,
      'h-control-md min-w-0 flex-1 bg-transparent text-neutral outline-none placeholder:text-neutral-subtle',
    ],
    // A live region, always in the page: it takes room only while it has something to say.
    empty: 'text-center text-sm text-neutral-muted data-empty:px-3 data-empty:py-6',
    // Text, then the count, then room for the check at the end. On a phone a row is a tap target.
    item: [listItem, 'gap-4 pe-8 whitespace-nowrap data-selected:font-medium max-md:min-h-tap'],
    itemText: 'truncate',
    // An option's text with its description under it: the row grows to hold both.
    itemBody: 'flex min-w-0 flex-col py-1.5',
    // Quiet and in the item's own weight while chosen; it wraps rather than widen the list.
    itemDescription: 'text-sm font-normal whitespace-normal text-neutral-muted',
    itemCount: 'ms-auto font-normal text-neutral-muted tabular-nums',
    // Selection shows instantly: the popup closes on select, so motion here is never seen.
    // A picture before the text (a flag, a logo), apart from the text the search reads.
    itemIcon: "-me-2 flex shrink-0 items-center [&_svg:not([class*='size-'])]:size-icon-md",
    itemIndicator: 'absolute end-2 flex size-icon-md items-center justify-center',
    // "Select all": a row like the items, its mark a check or, for some, a dash; a line under it.
    selectAll: [listItem, 'gap-4 pe-8 font-medium whitespace-nowrap max-md:min-h-tap'],
    // While results load or fail: a quiet line at the list's end. Idle, only a screen reader's.
    status: 'text-sm text-neutral-muted data-loading:px-2 data-loading:py-1.5',
    statusText: 'block px-2 py-1.5',
    groupLabel: listGroupLabel,
    separator: listSeparator,
  },
  variants: {
    /** The field's height: sm 32, md 36 (the default), lg 40, xl 44 px by --density, as a button's. */
    size: {
      sm: { trigger: controlSize.sm },
      md: { trigger: controlSize.md },
      lg: { trigger: controlSize.lg },
      xl: { trigger: controlSize.xl },
    },
  },
  defaultVariants: { size: 'md' },
});
