import { tv } from '#/utils/tv.js';

/**
 * The bar of chosen rows (variant Е of the lists, the prototype's `.bulk`). It is
 * sticky to the bottom of the page's scrolling area: over the rows while the list
 * runs past the window, in its own place under the pages once the list ends, so
 * it never covers the last row and needs no spacer. Centred in the page's column,
 * whatever the sidebar's width; across the column on a phone.
 */
export const actionBarStyles = tv({
  slots: {
    dock: [
      'pointer-events-none sticky bottom-5 z-20 mt-4 flex justify-center max-md:bottom-3',
      // It rises into place when the first row is chosen; reduced motion just shows it.
      'transition-[opacity,translate] duration-normal ease-out',
      'motion-reduce:transition-none starting:translate-y-2 starting:opacity-0',
    ],
    root: [
      'pointer-events-auto flex max-w-full flex-wrap items-center gap-x-4 gap-y-2',
      'border border-neutral bg-surface-overlay text-neutral shadow-overlay',
      // What a project may set: --action-bar-padding (all sides; 16px at the start and 8px above
      // and below by --density otherwise) and --action-bar-radius (--radius-lg otherwise).
      'rounded-(--ui-action-bar-r) [--ui-action-bar-r:var(--action-bar-radius,theme(--radius-lg))]',
      'ps-(--ui-action-bar-ps) [--ui-action-bar-ps:var(--action-bar-padding,calc(--spacing(4)*var(--density)))]',
      'py-(--ui-action-bar-py) [--ui-action-bar-py:var(--action-bar-padding,calc(--spacing(2)*var(--density)))]',
      // The end holds buttons, which bring their own room around their text and icon: it takes
      // the start's padding less 8px by --density, so the × sits about as far in as the count.
      'pe-[max(0px,calc(var(--ui-action-bar-ps)-calc(--spacing(2)*var(--density))))]',
      'max-md:w-full',
    ],
    count: 'text-md font-medium tabular-nums',
    actions: 'flex flex-wrap items-center gap-2 max-md:order-3 max-md:w-full',
    clear: 'max-md:ms-auto',
  },
});
