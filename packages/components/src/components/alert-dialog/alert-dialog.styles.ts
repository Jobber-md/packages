import {
  backdrop,
  dialogFrame,
  inPlacePopup,
  modalMotion,
  modalWidth,
  popupDescription,
  popupFooter,
  popupHeader,
  popupTitle,
  sheetPresentation,
} from '#/styles/recipes.js';
import { tv } from '#/utils/tv.js';

/**
 * Parent of an open nested alert dialog: steps back (slightly smaller, nudged down), blurs
 * and dims, as `dialog`'s nestedDialogMotion does. ui-sdk sets --dialog-stack and
 * data-nested-open.
 */
const nestedAlertMotion = [
  'transition-[opacity,scale,translate,filter]',
  'motion-safe:scale-[calc(1-0.04*var(--dialog-stack,0))]',
  'motion-safe:translate-y-[calc(var(--dialog-stack,0)*--spacing(3))]',
  'data-nested-open:blur-xs',
  'after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:bg-backdrop',
  'after:opacity-0 after:transition-opacity after:duration-slow after:ease-out',
  'data-nested-open:after:opacity-100',
];

/** The same panel as `dialog`; see dialog.styles.ts. */
export const alertDialogStyles = tv({
  slots: {
    // The size spelled out: rendered in place, it may be a grid's child that sets
    // `justify-self` on its children (a row Field's), which would shrink it to nothing.
    backdrop: [backdrop, 'size-full'],
    // In the top layer, centred by `inset-0 m-auto` on its own height; scrolls when taller
    // than the screen, a page's phone padding clear of its edges.
    content: [
      'fixed inset-0 z-50 m-auto h-fit max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)]',
      'overflow-y-auto overscroll-contain',
      dialogFrame,
      'border border-neutral bg-surface-overlay p-(--ui-dialog-p) text-neutral shadow-overlay outline-none',
      inPlacePopup,
      modalMotion,
      nestedAlertMotion,
      sheetPresentation,
      // As a sheet ui-sdk places it itself (its top, left and right inline): the centring goes.
      'data-[presentation=sheet]:bottom-auto data-[presentation=sheet]:m-0',
    ],
    // The title and its description; what follows sets its own distance (a form's mt-5).
    header: popupHeader,
    title: popupTitle,
    description: popupDescription,
    // The actions, at the end: side by side on the right, stacked on a phone with
    // the main one (last in the markup) on top.
    footer: ['mt-6', popupFooter],
  },
  variants: {
    /** sm 24rem, for a short question with its answers side by side; md 32rem (the default). */
    size: {
      sm: { content: modalWidth.sm },
      md: { content: modalWidth.md },
    },
  },
  defaultVariants: { size: 'md' },
});
