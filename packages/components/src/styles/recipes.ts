/**
 * Class recipes shared by several components. They read the theme's tokens, nothing else.
 * Keyboard focus isn't one: it is the `focus-ring` utility (utilities/focus-ring.css), so
 * the apps write the same class.
 */

/**
 * The text of a control one types into or opens: 14px, and 16px on a phone (below `md`),
 * since Safari on iOS zooms the page into a focused field whose text is smaller and the
 * layout shifts. On text inputs, textareas, select and date triggers,
 * comboboxes and date parts alike, so a form's fields read as one size on a phone.
 */
export const controlText = 'text-md max-md:text-lg';

/**
 * A control's height: --ui-control-h, the control's own size (`controlSize`) or one set on an
 * element around it (an InputGroup's, a date picker's box), 36px by --density otherwise.
 */
const controlHeight = 'h-[var(--ui-control-h,var(--height-control-md))]';

/**
 * The size of a control or of a group of them, sm 32, md 36, lg 40, xl 44 px by --density, as a
 * button's: it sets --ui-control-h, which the controls in it read, so a size on a group sizes
 * its fields too. The `size` variant of every text field, select trigger and field box.
 */
export const controlSize = {
  sm: '[--ui-control-h:var(--height-control-sm)]',
  md: '[--ui-control-h:var(--height-control-md)]',
  lg: '[--ui-control-h:var(--height-control-lg)]',
  xl: '[--ui-control-h:var(--height-control-xl)]',
} as const;

/** A control's or a field box's size: sm, md (the default), lg or xl. */
export type ControlSize = keyof typeof controlSize;

/**
 * A gauge's fill per tone (Meter, Progress), the scale of Badge and Alert: the root sets it,
 * the indicator inside paints with it (`gaugeFill`), so the tone is given once.
 */
export const gaugeTone = {
  neutral: '[--ui-gauge-fill:var(--bg-neutral)]',
  primary: '[--ui-gauge-fill:var(--bg-primary)]',
  success: '[--ui-gauge-fill:var(--bg-success)]',
  warning: '[--ui-gauge-fill:var(--bg-warning)]',
  danger: '[--ui-gauge-fill:var(--bg-danger)]',
  info: '[--ui-gauge-fill:var(--bg-info)]',
} as const;

export const gaugeFill = 'bg-(--ui-gauge-fill,var(--bg-primary))';

/**
 * Text inputs and select-like triggers: the control border (Lc 45), darker under
 * the pointer; focused, the border and a 1px outline in the focus colour make 2px.
 */
export const control = [
  controlHeight,
  'w-full min-w-0 rounded-md border border-control bg-surface px-3 text-neutral',
  controlText,
  'placeholder:text-neutral-subtle outline-none transition-[border-color] duration-fast ease-out',
  'hover:border-control-hover focus-visible:border-focus focus-visible:outline-solid focus-visible:outline-1 focus-visible:outline-focus',
  'data-invalid:border-danger data-invalid:focus-visible:outline-danger-focus',
  'disabled:cursor-not-allowed disabled:opacity-disabled data-disabled:cursor-not-allowed data-disabled:opacity-disabled',
  // Read-only (ui-sdk's `data-readonly`): seen, not changed, so it looks still: a muted fill,
  // no darker border under the pointer.
  'data-readonly:bg-surface-muted data-readonly:hover:border-control',
];

/**
 * Wrapper that shows the focus state of an input inside it. It doesn't clip what's inside:
 * a button in it takes taps 44px around it on a touch screen (`tap-target`), past the
 * field's edges. What fills the field's ends rounds its own corners (`groupEdge`).
 */
export const controlGroup = [
  controlHeight,
  'flex w-full min-w-0 items-center rounded-md border border-control bg-surface',
  controlText,
  'transition-[border-color] duration-fast ease-out hover:border-control-hover',
  'focus-within:border-focus focus-within:outline-solid focus-within:outline-1 focus-within:outline-focus',
  'data-invalid:border-danger data-invalid:focus-within:outline-danger-focus',
  // Red as a control in it is: a Field's error, or the control's own (`aria-invalid`).
  'has-[[aria-invalid=true]]:border-danger has-[[aria-invalid=true]]:focus-within:outline-danger-focus',
  'data-disabled:cursor-not-allowed data-disabled:opacity-disabled',
  // Read-only, as a `control` is: by its own `data-readonly` or a control's in it.
  'data-readonly:bg-surface-muted has-data-readonly:bg-surface-muted',
  'data-readonly:hover:border-control has-data-readonly:hover:border-control',
];

/**
 * A part at an end of a control group fills its corner: the group's radius less its
 * border, so a button's hover and press fill (or a browser's autofill) keeps the field's
 * shape without the group clipping it.
 */
const groupEdge = [
  'first:rounded-s-[calc(var(--radius-md)-1px)]',
  'last:rounded-e-[calc(var(--radius-md)-1px)]',
];

/** Bare input inside a control group. */
export const groupInput = [
  'h-full w-full min-w-0 flex-1 bg-transparent px-2 text-neutral outline-none placeholder:text-neutral-subtle',
  controlText,
  groupEdge,
];

/**
 * Icon-sized button inside a control group: 32px wide and as tall as the field, and on a
 * touch screen it takes taps 44px around it. Two side by side (a clear button and a
 * chevron) share the overlap: the later one, the chevron, gets it, so a tap between them
 * opens the list rather than clearing the value.
 */
export const groupButton = [
  'relative flex h-full w-8 shrink-0 items-center justify-center text-neutral-muted outline-none',
  'tap-target',
  groupEdge,
  'hover:bg-neutral-subtle-hover hover:text-neutral active:bg-neutral-subtle-pressed',
  'focus-visible:bg-neutral-subtle-hover data-disabled:pointer-events-none',
];

/**
 * A field whose input is its own frame, with buttons and icons lying over its ends: so a
 * popup placed against the input (a combobox's, an autocomplete's) lines up with the whole
 * field. The group holds them and says which are there, by the end of their `data-slot`:
 * --trigger, --clear, --addon-start and --addon-end are the room each takes, 0 without it.
 * Its addons go before its buttons, so the last button rounds the field's end.
 */
export const overlayGroup = [
  'group/overlay relative w-full min-w-0',
  'has-[>[data-slot$=-trigger]]:[--trigger:--spacing(8)]',
  'has-[>[data-slot$=-clear]]:[--clear:--spacing(8)]',
  'has-[>[data-slot$=-addon][data-align=start]]:[--addon-start:calc(--spacing(2.5)+var(--size-icon-md))]',
  'has-[>[data-slot$=-addon][data-align=end]]:[--addon-end:calc(--spacing(2.5)+var(--size-icon-md))]',
];

/** The frame of an `overlayGroup`: a `control` that leaves room for what lies over it. */
export const overlayInput = [
  control,
  'px-2 ps-[calc(--spacing(2)+var(--addon-start,0px))]',
  'pe-[calc(--spacing(2)+var(--addon-end,0px)+var(--clear,0px)+var(--trigger,0px))]',
  'group-hover/overlay:border-control-hover',
  'aria-invalid:border-danger aria-invalid:focus-visible:outline-danger-focus',
];

/**
 * A `groupButton` over the end of an `overlayGroup`'s input, 1px in from its border: the
 * trigger at the end, the clear button before it.
 */
const overlayButton = [
  groupButton,
  'absolute inset-y-px h-auto',
  "[&_svg:not([class*='size-'])]:size-icon-sm",
];

export const overlayTrigger = [overlayButton, 'end-px'];

export const overlayClear = [
  overlayButton,
  'end-[calc(1px+var(--trigger,0px))]',
  // Shown while there is something to clear: it fades in, so the field's end doesn't jump.
  'transition-opacity duration-fast ease-out starting:opacity-0',
];

/** An icon over an `overlayGroup`'s input, at its start or before its buttons. */
export const overlayAddon = [
  'pointer-events-none absolute inset-y-px flex items-center text-neutral-subtle',
  '[&_svg]:size-icon-md',
  'data-[align=start]:start-[calc(1px+--spacing(2.5))]',
  'data-[align=end]:end-[calc(1px+--spacing(2.5)+var(--clear,0px)+var(--trigger,0px))]',
];

/**
 * Press feedback for anything pressable (buttons, toggles, triggers): a slight
 * shrink while held, which tells the user the press landed. --scale-press is 1
 * with reduced motion.
 */
export const pressable = 'transition-[scale] duration-fast ease-out active:scale-press';

/** Ghost button: muted until hovered or pressed. */
export const ghost =
  'text-neutral-muted hover:bg-neutral-subtle-hover hover:text-neutral active:bg-neutral-subtle-pressed';

/**
 * A panel over the page: popovers, menus, select lists. Its shadow is the overlay elevation.
 * Its radius is --popup-radius where a project sets one, --radius-lg otherwise. A popup
 * says its padding as --ui-popup-p (`[--ui-popup-p:--spacing(1)] p-1`), and the items in it are
 * rounded concentrically: the popup's radius less that padding and its 1px border, at least
 * --radius-sm (`listItem`).
 */
export const popupSurface = [
  '[--ui-popup-r:var(--popup-radius,theme(--radius-lg))] rounded-(--ui-popup-r)',
  '[--ui-item-r:max(theme(--radius-sm),calc(var(--ui-popup-r)-var(--ui-popup-p,0px)-1px))]',
  'border border-neutral bg-surface-overlay text-neutral shadow-overlay outline-none',
];

/**
 * A popup that renders in place (ui-sdk's, in the top layer) rather than in `<body>`
 * inherits the text of wherever its trigger sits: a heading, a truncated table cell, a
 * button's weight. This sets the page's text back. Descendant selectors of those
 * ancestors (`[&_svg]:…`) still reach it: keep popups out of such wrappers.
 */
export const inPlacePopup =
  'text-start font-sans text-md font-normal tracking-normal whitespace-normal not-italic normal-case cursor-auto';

/**
 * An anchored popup is out of the flow from its first render. ui-sdk mounts it in place, beside
 * its trigger, and moves it to the top layer a moment later (`showPopover()` in a ref callback).
 * In between, a descendant's enter animation (a checked item's or checkbox's indicator, a tab's)
 * flushes styles, and inside an `@container` WebKit lays the popup out in its trigger's row then;
 * once in the top layer, the row keeps the popup's width (a WebKit bug). In Safari the header's
 * actions jumped left by the language menu's width for a few frames. On the content of menus,
 * selects, comboboxes, autocompletes, popovers and date pickers. A sheet
 * (`data-presentation="sheet"`) stays where ui-sdk puts it.
 */
export const anchoredOutOfFlow = 'data-[presentation=popover]:fixed';

/**
 * Popup anchored to a trigger: grows out of it (Base UI and ui-sdk set --transform-origin)
 * at --transition-duration-normal and closes at --transition-duration-fast, since closing needs no attention.
 * Transitions, not keyframes, so a popup closed while opening turns back smoothly.
 * Reduced motion: the durations are 0.
 */
export const anchoredMotion = [
  'origin-(--transform-origin) transition-[opacity,scale] duration-normal ease-out',
  'data-ending-style:duration-fast',
  // ui-sdk asks for no animation: a tooltip that opens at once, the next one in a group.
  'data-instant:transition-none',
  'data-starting-style:opacity-0 data-ending-style:opacity-0',
  'data-starting-style:scale-98 data-ending-style:scale-98',
];

/** Modal popup: not anchored, so it scales from its centre. Closes faster than it opens. */
export const modalMotion = [
  'transition-[opacity,scale] duration-slow ease-out data-ending-style:duration-normal',
  'data-starting-style:opacity-0 data-ending-style:opacity-0',
  'data-starting-style:scale-98 data-ending-style:scale-98',
];

/**
 * A dialog's radius and padding, for the dialog and the alert dialog: --dialog-radius and
 * --dialog-padding where a project sets them, --radius-xl and 24px by --density otherwise.
 * What sits inside against the padding rounds its corners with --dialog-inner-radius.
 */
export const dialogFrame = [
  '[--ui-dialog-r:var(--dialog-radius,theme(--radius-xl))] rounded-(--ui-dialog-r)',
  '[--ui-dialog-p:var(--dialog-padding,calc(--spacing(6)*var(--density)))]',
  '[--dialog-inner-radius:max(0px,calc(var(--ui-dialog-r)-var(--ui-dialog-p)))]',
];

/**
 * A popup presented as a bottom sheet (`presentation="sheet"`, or `"auto"` on a small touch
 * screen): the screen's width, up to --max-height-sheet tall, its top corners rounded
 * (--sheet-radius where a project sets one, --radius-xl otherwise), clear of the home bar, with
 * no border and the sheet's shadow. ui-sdk slides it up: the popup's own scale and fade stay
 * off. Its items take a tap's height. On the content of every popup with `presentation`:
 * menus, selects, comboboxes, autocompletes, date pickers, popovers, dialogs.
 */
export const sheetPresentation = [
  '[--ui-sheet-r:var(--sheet-radius,theme(--radius-xl))]',
  'data-[presentation=sheet]:w-full data-[presentation=sheet]:max-w-none data-[presentation=sheet]:min-w-0',
  'data-[presentation=sheet]:max-h-sheet data-[presentation=sheet]:border-0 data-[presentation=sheet]:shadow-sheet',
  'data-[presentation=sheet]:rounded-t-(--ui-sheet-r) data-[presentation=sheet]:rounded-b-none',
  'data-[presentation=sheet]:px-4 data-[presentation=sheet]:pt-4 data-[presentation=sheet]:pb-[max(env(safe-area-inset-bottom),--spacing(4))]',
  'data-[presentation=sheet]:data-starting-style:scale-100 data-[presentation=sheet]:data-starting-style:opacity-100',
  'data-[presentation=sheet]:data-ending-style:scale-100 data-[presentation=sheet]:data-ending-style:opacity-100',
  'data-[presentation=sheet]:[&_[data-slot$=-item]]:min-h-tap',
  // What the page dims to behind the sheet.
  '[--sheet-backdrop:var(--backdrop)]',
];

/** Dimmed layer behind modals; fades with the popup so both read as one surface. */
export const backdrop = [
  'fixed inset-0 z-50 bg-backdrop backdrop-blur-xs transition-opacity duration-slow ease-out',
  'data-ending-style:duration-normal',
  'data-starting-style:opacity-0 data-ending-style:opacity-0',
];

/**
 * Option in a menu, select or combobox. Highlight is instant: it changes on every key press.
 * It takes the chip's fill, not the hover token: in dark that token equals `surface-overlay`.
 */
export const listItem = [
  // Concentric in a popup (`popupSurface`), --radius-md elsewhere.
  'relative flex min-h-control-md cursor-default items-center gap-3 rounded-[var(--ui-item-r,theme(--radius-md))] px-2 text-md text-neutral outline-none select-none',
  'data-highlighted:bg-neutral-subtle active:bg-neutral-subtle-pressed',
  'data-disabled:pointer-events-none data-disabled:opacity-disabled',
  "[&_svg:not([class*='size-'])]:size-icon-md [&_svg]:shrink-0 [&_svg]:text-neutral-subtle",
  // What matched the search (ui-sdk's <mark> in an ItemText): bolder, not the browser's yellow.
  '[&_mark]:bg-transparent [&_mark]:font-semibold [&_mark]:text-inherit',
  // An item's shortcut hint (a MenuItem's `shortcut`): at the row's end, small and quiet.
  '[&_[data-slot$=shortcut]]:ms-auto [&_[data-slot$=shortcut]]:ps-4 [&_[data-slot$=shortcut]]:text-xs [&_[data-slot$=shortcut]]:text-neutral-muted',
];

export const listGroupLabel = 'px-2 py-1.5 text-xs font-medium text-neutral-subtle';

export const listSeparator = '-mx-1 my-1 border-t border-neutral';

export const popupTitle = 'text-heading-3 text-neutral';

export const popupDescription = 'text-md text-neutral-muted';

/**
 * A modal's widest, by its `size`: sm 24rem, md 32rem (the default), lg 42rem, xl 56rem, 2xl
 * 72rem, for a table or a code sample. Each step is about a third wider than the one before.
 */
export const modalWidth = {
  sm: 'max-w-sm',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
  '2xl': 'max-w-6xl',
} as const;

/**
 * A popup's arrow: a corner of its surface turned 45°, half out of the edge that faces the
 * trigger (ui-sdk places it along that edge and sets `data-side`). Its colour is the popup's.
 */
export const popupArrow = [
  'pointer-events-none absolute size-2.5 rotate-45 bg-inherit',
  'data-[side=bottom]:-top-1.25 data-[side=top]:-bottom-1.25',
  'data-[side=left]:-right-1.25 data-[side=right]:-left-1.25',
];

/** The arrow of a framed popup (popupSurface): the frame along its two outer sides. */
export const popupArrowBorder = [
  'border-inherit',
  'data-[side=bottom]:border-t data-[side=bottom]:border-l',
  'data-[side=top]:border-r data-[side=top]:border-b',
  'data-[side=left]:border-t data-[side=left]:border-r',
  'data-[side=right]:border-b data-[side=right]:border-l',
];

/**
 * An overlay's title and description, one block at its top (Dialog, AlertDialog, Drawer,
 * Popover). Beside a close button, written before or after it, it leaves the button's room.
 */
export const popupHeader = [
  'flex flex-col gap-1',
  'has-[~[data-close-button]]:pe-10 [[data-close-button]~&]:pe-10',
];

/** An overlay's actions: side by side at the end, stacked on a phone with the main one (last) on top. */
export const popupFooter = 'flex flex-col-reverse gap-2 sm:flex-row sm:justify-end';

/** The × of an overlay, in its top end corner over its padding (the overlay is its containing block). */
export const popupClose = 'absolute end-(--ui-close-inset) top-(--ui-close-inset)';

export const fieldLabel = 'text-sm font-medium text-neutral data-disabled:opacity-disabled';

/**
 * A popup's scrolling body (`DialogBody`, `DrawerBody`), on a ScrollArea root: it takes the
 * room the popup has left (`min-h-0 flex-1`, a flex column so its viewport shrinks with it).
 * A hairline shows under what stays above it while content is scrolled away upwards, and
 * over what stays below it while there is more below (ui-sdk's data-overflow-y with
 * data-at-y-start / -end; nothing shows until the scroll area has measured).
 * The popup's side padding is --popup-gutter: the body bleeds into it with a negative margin
 * and its viewport puts it back inside, so the scrollbar and the focus ring run along the
 * popup's edge, not through the text. An edge-to-edge body sets `[--popup-gutter:0px]`.
 */
export const popupBody = [
  'flex min-h-0 flex-1 flex-col border-y border-transparent transition-colors duration-fast',
  '-mx-(--popup-gutter)',
  'data-overflow-y:not-data-at-y-start:border-t-neutral data-overflow-y:not-data-at-y-end:border-b-neutral',
];

/** The body's viewport: shrinks with the body; focusable when it scrolls, so keys scroll it. */
export const popupBodyViewport = 'min-h-0 flex-1 px-(--popup-gutter)';
