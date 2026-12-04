import {
  inPlacePopup,
  popupBody,
  popupBodyViewport,
  popupClose,
  popupDescription,
  popupFooter,
  popupHeader,
  popupTitle,
} from '#/styles/recipes.js';
import { tv } from '#/utils/tv.js';

const side = {
  bottom: [
    'data-[side=bottom]:max-h-sheet data-[side=bottom]:w-full data-[side=bottom]:rounded-t-xl',
    'data-[side=bottom]:after:inset-x-0 data-[side=bottom]:after:top-full data-[side=bottom]:after:h-24',
  ],
  top: [
    'data-[side=top]:max-h-sheet data-[side=top]:w-full data-[side=top]:rounded-b-xl',
    'data-[side=top]:after:inset-x-0 data-[side=top]:after:bottom-full data-[side=top]:after:h-24',
  ],
  right: [
    'data-[side=right]:h-full data-[side=right]:w-105 data-[side=right]:max-w-full data-[side=right]:rounded-l-xl',
    'data-[side=right]:after:inset-y-0 data-[side=right]:after:left-full data-[side=right]:after:w-24',
  ],
  left: [
    'data-[side=left]:h-full data-[side=left]:w-105 data-[side=left]:max-w-full data-[side=left]:rounded-r-xl',
    'data-[side=left]:after:inset-y-0 data-[side=left]:after:right-full data-[side=left]:after:w-24',
  ],
};

/**
 * What DrawerContent puts the children in, when they have a `DrawerBody` (marked
 * `data-drawer-body`: ui-sdk's scroll area keeps its own `data-slot`): it stops scrolling whole,
 * and the title and actions stay put while the body takes what is left and scrolls. A `<form>`
 * around the parts keeps the column going itself (`flex min-h-0 flex-col`, or `contents`).
 * Only its children and theirs count: a dialog opened from the drawer renders in place, inside it.
 */
const withBody = 'has-[>[data-drawer-body],>*>[data-drawer-body]]:overflow-hidden';

/**
 * A sheet: from the bottom (the default) up to --sheet-max tall,
 * or from a side the window's height and a panel's width. The free edge takes
 * the sheet's radius; the side on the screen's edge stays square.
 *
 * ui-sdk places the sheet in a full-screen viewport and moves it itself: it slides in and
 * follows the finger with `translate`, springs back or flies off on release, fades instead
 * of sliding under reduced motion, and rises above the phone's keyboard. So nothing here
 * sets `translate`, `transform` or a transition on the sheet, nor the backdrop's opacity
 * (it follows --drawer-dim). Each side is keyed off `data-side`, which mirrors
 * `<Drawer side>` (default "bottom": a bottom sheet).
 *
 * A drag past the open edge (the spring's rubber band) would show a gap between the sheet
 * and the screen's edge: the `after` element, the sheet's colour, covers it.
 */
export const drawerStyles = tv({
  slots: {
    // The grab bar: a short pill at the sheet's top, a tap within 44px on a touch screen.
    handle: [
      'relative mx-auto my-2 block h-1.5 w-10 shrink-0 rounded-full bg-neutral-subtle-pressed',
      'tap-target cursor-grab focus-ring active:cursor-grabbing',
    ],
    // The size spelled out: rendered in place, it may be a grid's child that sets
    // `justify-self` on its children, which would shrink it to nothing.
    backdrop: 'fixed inset-0 z-50 size-full bg-backdrop backdrop-blur-xs',
    // The sheet: ui-sdk's DrawerContent. No border: the shadow and the scrim set it off the
    // page. It doesn't scroll: what is taller than the sheet scrolls in
    // the scroller, or in the body when there is one.
    popup: [
      'relative flex flex-col bg-surface-overlay text-neutral shadow-sheet outline-none',
      'after:absolute after:bg-inherit',
      'data-dragging:select-none',
      inPlacePopup,
      side.bottom,
      side.top,
      side.right,
      side.left,
    ],
    // What DrawerContent puts the children in, a column 16px apart. It scrolls first: a drag
    // down on it moves the sheet once it's at the top. The bottom padding keeps the last row
    // clear of the phone's home indicator.
    // What a project may set: --drawer-padding (16px by --density otherwise).
    scroller: [
      'flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain',
      'p-(--ui-drawer-p) [--ui-drawer-p:var(--drawer-padding,calc(--spacing(4)*var(--density)))]',
      'pb-[max(env(safe-area-inset-bottom),var(--ui-drawer-p))]',
      withBody,
    ],
    header: popupHeader,
    title: popupTitle,
    description: popupDescription,
    // At the sheet's end however short its content: the column's last row.
    footer: ['mt-auto', popupFooter],
    // 8px from the corner, within the sheet's 16px padding.
    close: [popupClose, '[--ui-close-inset:--spacing(2)]'],
    // The scroller's sides, so the body bleeds to the sheet's edges; 16px outside one.
    body: [popupBody, '[--popup-gutter:var(--ui-drawer-p,--spacing(4))]'],
    bodyViewport: popupBodyViewport,
  },
});
