import { tv } from '#/utils/tv.js';

export const accordionStyles = tv({
  slots: {
    root: 'flex w-full flex-col',
    item: 'border-b border-neutral',
    header: 'flex',
    trigger: [
      'group flex min-w-0 flex-1 items-center justify-between gap-4 rounded-sm py-3 text-start text-md font-medium text-neutral hover:not-data-disabled:underline',
      'data-disabled:cursor-not-allowed data-disabled:opacity-disabled',
      'focus-ring',
    ],
    // Turns with the panel: same duration and curve, so both read as one motion.
    icon: 'size-icon-md shrink-0 text-neutral-subtle transition-transform duration-normal ease-out group-data-open:rotate-180 motion-reduce:transition-none',
    // ui-sdk's height pattern: --accordion-panel-height is measured, so padding
    // goes on the inner div. Reduced motion drops the height change and keeps the fade.
    panel: [
      'h-(--accordion-panel-height) overflow-hidden transition-[height,opacity] duration-normal ease-out motion-reduce:transition-opacity',
      'data-starting-style:h-0 data-starting-style:opacity-0',
      'data-ending-style:h-0 data-ending-style:opacity-0',
    ],
    content: 'pb-3 text-md text-neutral-muted',
  },
});
