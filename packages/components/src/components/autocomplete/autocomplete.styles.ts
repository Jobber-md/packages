import {
  anchoredMotion,
  anchoredOutOfFlow,
  controlSize,
  fieldLabel,
  inPlacePopup,
  listGroupLabel,
  listItem,
  listSeparator,
  overlayClear,
  overlayGroup,
  overlayInput,
  overlayTrigger,
  popupSurface,
  sheetPresentation,
} from '#/styles/recipes.js';
import { tv } from '#/utils/tv.js';

/**
 * The input is the frame: ui-sdk places the suggestions against it and has no group part, so
 * the clear and trigger buttons lie over its end (`overlayGroup`).
 */
export const autocompleteStyles = tv({
  slots: {
    label: fieldLabel,
    inputGroup: overlayGroup,
    input: overlayInput,
    trigger: overlayTrigger,
    clear: overlayClear,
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
    item: [listItem, 'max-md:min-h-tap'],
  },
  variants: {
    /** The field's height: sm 32, md 36 (the default), lg 40, xl 44 px by --density, as a button's. */
    size: {
      sm: { input: controlSize.sm },
      md: { input: controlSize.md },
      lg: { input: controlSize.lg },
      xl: { input: controlSize.xl },
    },
  },
  defaultVariants: { size: 'md' },
});
