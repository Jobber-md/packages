import {
  anchoredMotion,
  anchoredOutOfFlow,
  controlGroup,
  controlSize,
  fieldLabel,
  groupInput,
  inPlacePopup,
  listGroupLabel,
  listItem,
  listSeparator,
  overlayAddon,
  overlayClear,
  overlayGroup,
  overlayInput,
  overlayTrigger,
  popupSurface,
  sheetPresentation,
} from '#/styles/recipes.js';
import { tv } from '#/utils/tv.js';

const chipsState = [
  'has-[[data-slot=combobox-input][aria-invalid=true]]:border-danger',
  'has-[[data-slot=combobox-input][aria-invalid=true]]:focus-within:outline-danger-focus',
  'has-[[data-slot=combobox-input][data-disabled]]:cursor-not-allowed has-[[data-slot=combobox-input][data-disabled]]:opacity-disabled',
];

/**
 * The frame is what ui-sdk places the list against: a single combobox's input, with its icons
 * and buttons lying over its ends (`overlayGroup`), or a multiple one's chips, with the input
 * among them and the buttons over the chips' end. The chips read the input's state from
 * inside: ui-sdk marks it `aria-invalid` in an invalid Field and `data-disabled` while the
 * combobox is disabled.
 */
export const comboboxStyles = tv({
  slots: {
    inputGroup: overlayGroup,
    input: '',
    trigger: overlayTrigger,
    clear: overlayClear,
    addon: overlayAddon,
    // As tall as the room allows, up to the design's longest list (the command menu's).
    // ui-sdk sets --available-height, --available-width and --anchor-width on the content.
    content: [
      popupSurface,
      inPlacePopup,
      anchoredOutOfFlow,
      anchoredMotion,
      'max-h-[min(var(--available-height),--spacing(100))] w-(--anchor-width) max-w-(--available-width) overflow-y-auto p-(--ui-popup-p) [--ui-popup-p:var(--popup-padding,calc(--spacing(1)*var(--density)))]',
      sheetPresentation,
    ],
    status: 'px-2 py-1.5 text-sm text-neutral-muted',
    empty: 'px-2 py-6 text-center text-md text-neutral-muted empty:hidden',
    list: 'outline-none',
    separator: listSeparator,
    groupLabel: listGroupLabel,
    label: fieldLabel,
    item: [listItem, 'pe-8 data-selected:font-medium max-md:min-h-tap'],
    // "Create «…»": a row like the items, busy while it saves.
    create: [listItem, 'data-pending:cursor-progress max-md:min-h-tap'],
    itemIndicator: 'absolute end-2 flex size-icon-md items-center justify-center',
    // An option's text with its description under it: the row grows to hold both.
    itemBody: 'flex min-w-0 flex-col py-1.5',
    // Quiet and in the item's own weight while chosen; it wraps rather than widen the list.
    itemDescription: 'text-sm font-normal whitespace-normal text-neutral-muted',
    // The frame of a multiple combobox: it grows to fit the rows the chips wrap onto, and
    // leaves room at its end for the buttons over it, as an `overlayGroup` does.
    chips: [
      controlGroup,
      chipsState,
      'relative h-auto min-h-[var(--ui-control-h,var(--height-control-md))] flex-wrap gap-1 ps-1',
      // 4px over and under the rows, less in a small frame, so one row of chips keeps its height.
      'py-[min(--spacing(1),calc((var(--ui-control-h,var(--height-control-md))-var(--spacing)*6-2px)/2))]',
      'pe-[calc(--spacing(1)+var(--clear,0px)+var(--trigger,0px))]',
      'has-[>[data-slot=combobox-trigger]]:[--trigger:--spacing(8)]',
      'has-[>[data-slot=combobox-clear]]:[--clear:--spacing(8)]',
    ],
    chip: [
      'inline-flex items-center gap-1 rounded-sm bg-neutral-subtle px-2 py-0.5 text-xs font-medium text-neutral outline-none',
      // A name of one long word breaks rather than leaves the field.
      'max-w-full wrap-anywhere',
      // A chip hovers to the pressed shade: the hover token is lighter than the chip.
      'focus:bg-neutral-subtle-pressed focus-visible:bg-neutral-subtle-pressed',
      // On a touch screen the chip is 32px tall and its end is the remove button's (below);
      // a chip that can't be removed keeps its padding.
      'pointer-coarse:min-h-8 pointer-coarse:has-data-[slot=combobox-chip-remove]:pe-0',
    ],
    chipRemove: [
      'rounded-sm text-neutral-muted outline-none hover:text-neutral',
      "[&_svg:not([class*='size-'])]:size-icon-xs",
      /*
       * On a touch screen a plain `tap-target` would cover the chip's label and its
       * neighbours, so a tap on a name would remove it. Instead the × takes the chip's end at
       * full height, 32×32, and its hit area reaches into the 4px gaps around it (half the
       * gap between rows, the whole gap to the next chip): about 36×36, never over a label.
       */
      'pointer-coarse:relative pointer-coarse:-my-0.5 pointer-coarse:flex pointer-coarse:w-8 pointer-coarse:shrink-0 pointer-coarse:items-center pointer-coarse:justify-center pointer-coarse:self-stretch',
      "pointer-coarse:[&_svg:not([class*='size-'])]:size-icon-sm",
      'pointer-coarse:before:absolute pointer-coarse:before:-inset-y-0.5 pointer-coarse:before:start-0 pointer-coarse:before:-end-1',
    ],
  },
  variants: {
    /** The field's height: sm 32, md 36 (the default), lg 40, xl 44 px by --density, as a button's. */
    size: {
      sm: { input: controlSize.sm, chips: controlSize.sm },
      md: { input: controlSize.md, chips: controlSize.md },
      lg: { input: controlSize.lg, chips: controlSize.lg },
      xl: { input: controlSize.xl, chips: controlSize.xl },
    },
    // Among the chips (ComboboxChips says so): the input takes the rest of the line at chip
    // height, bare, and the buttons lie over the chips' end inside their border.
    inChips: {
      false: { input: overlayInput },
      true: {
        input: [groupInput, 'h-6 min-w-12 px-1'],
        trigger: 'inset-y-0 end-0',
        clear: 'inset-y-0 end-[var(--trigger,0px)]',
      },
    },
  },
  defaultVariants: { size: 'md', inChips: false },
});
