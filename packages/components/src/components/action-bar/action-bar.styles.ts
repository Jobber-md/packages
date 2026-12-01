import { tv } from '#/utils/tv.js';

/*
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
      'rounded-lg border border-neutral bg-surface-overlay py-2 ps-4 pe-2 text-neutral shadow-overlay',
      'max-md:w-full',
    ],
    count: 'text-md font-medium tabular-nums',
    actions: 'flex flex-wrap items-center gap-2 max-md:order-3 max-md:w-full',
    clear: 'max-md:ms-auto',
  },
});
