import {
  backdrop,
  dialogFrame,
  inPlacePopup,
  modalMotion,
  modalWidth,
  popupBody,
  popupBodyViewport,
  popupClose,
  popupDescription,
  popupFooter,
  popupHeader,
  popupTitle,
  sheetPresentation,
} from '#/styles/recipes.js';
import { tv } from '#/utils/tv.js';

/**
 * Parent of an open nested dialog: steps back (slightly smaller, nudged down), blurs and
 * dims, so the stack reads as depth. ui-sdk sets --dialog-stack and data-nested-open, for
 * its dialogs and alert dialogs alike. The transition list adds `translate` and `filter`
 * to the modal recipe's opacity and scale. The dimming is one more scrim over the parent:
 * it reads as lying under the child's.
 */
export const nestedDialogMotion = [
  'transition-[opacity,scale,translate,filter]',
  'motion-safe:scale-[calc(1-0.04*var(--dialog-stack,0))]',
  'motion-safe:translate-y-[calc(var(--dialog-stack,0)*--spacing(3))]',
  'data-nested-open:blur-xs',
  'after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:bg-backdrop',
  'after:opacity-0 after:transition-opacity after:duration-slow after:ease-out',
  'data-nested-open:after:opacity-100',
];

/**
 * What DialogContent puts the children in, when they have a `DialogBody` (marked
 * `data-dialog-body`: ui-sdk's scroll area keeps its own `data-slot`): it stops scrolling whole
 * and becomes a column whose header and footer stay put while the body takes what is left and
 * scrolls. A `<form>` between it and the parts keeps the column going itself (`flex min-h-0
 * flex-col`, or `contents`). Only its children and theirs count: a nested dialog renders in
 * place, inside it, and may have a body of its own.
 */
const withBody = [
  'has-[>[data-dialog-body],>*>[data-dialog-body]]:flex',
  'has-[>[data-dialog-body],>*>[data-dialog-body]]:flex-col',
  'has-[>[data-dialog-body],>*>[data-dialog-body]]:overflow-hidden',
];

/**
 * The raised surface, the sheet's radius, the popover's
 * shadow, a line around it for the dark mode, 24px inside.
 */
export const dialogStyles = tv({
  slots: {
    // The size spelled out: rendered in place, it may be a grid's child that sets
    // `justify-self` on its children, which would shrink it to nothing.
    backdrop: [backdrop, 'size-full'],
    // The dialog itself, in the top layer, centred by `inset-0 m-auto` on its own height and
    // 16px clear of the screen's edges, a phone page's padding. It doesn't scroll: what is
    // taller than the screen scrolls in the scroller, or in the body when there is one.
    popup: [
      'fixed inset-0 z-50 m-auto flex h-fit max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] flex-col',
      dialogFrame,
      'border border-neutral bg-surface-overlay text-neutral shadow-overlay outline-none',
      inPlacePopup,
      modalMotion,
      nestedDialogMotion,
      sheetPresentation,
      // As a sheet ui-sdk places it itself (its top, left and right inline): the centring goes.
      'data-[presentation=sheet]:bottom-auto data-[presentation=sheet]:m-0',
      // Its scroller has the dialog's padding already: the sheet adds the home bar's room alone.
      'data-[presentation=sheet]:px-0 data-[presentation=sheet]:pt-0',
    ],
    // What DialogContent puts the children in: it scrolls, header and actions with it,
    // unless there is a body.
    scroller: [
      'min-h-0 overflow-y-auto overscroll-contain rounded-[inherit] p-(--ui-dialog-p)',
      withBody,
    ],
    // The title and its description; what follows sets its own distance (a form's mt-5).
    header: popupHeader,
    title: popupTitle,
    description: popupDescription,
    // The popup's sides.
    body: [popupBody, 'mt-5 [--popup-gutter:var(--ui-dialog-p)]'],
    bodyViewport: popupBodyViewport,
    // The actions, at the end: side by side on the right, stacked on a phone with
    // the main one (last in the markup) on top.
    footer: ['mt-6', popupFooter],
    // 12px from the corner: within the dialog's 24px padding, beside the title's first line.
    close: [popupClose, '[--ui-close-inset:--spacing(3)]'],
  },
  variants: {
    /**
     * How wide it may grow: sm 24rem, md 32rem (the default), lg 42rem, xl 56rem, 2xl 72rem
     * (a table, a code sample); a sheet takes the screen's width.
     */
    size: {
      sm: { popup: modalWidth.sm },
      md: { popup: modalWidth.md },
      lg: { popup: modalWidth.lg },
      xl: { popup: modalWidth.xl },
      '2xl': { popup: modalWidth['2xl'] },
    },
  },
  defaultVariants: { size: 'md' },
});
