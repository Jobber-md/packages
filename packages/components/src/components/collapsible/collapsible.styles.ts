import { tv } from '#/utils/tv.js';

export const collapsibleStyles = tv({
  slots: {
    root: 'flex flex-col',
    trigger: [
      'group inline-flex items-center gap-2 rounded-sm text-md font-medium',
      'data-disabled:cursor-not-allowed data-disabled:opacity-disabled',
      'focus-ring',
    ],
    // Same height pattern as the accordion panel; put padding on a child, not here.
    panel: [
      'h-(--collapsible-panel-height) overflow-hidden transition-[height,opacity] duration-normal ease-out motion-reduce:transition-opacity',
      'data-starting-style:h-0 data-starting-style:opacity-0',
      'data-ending-style:h-0 data-ending-style:opacity-0',
    ],
  },
});
