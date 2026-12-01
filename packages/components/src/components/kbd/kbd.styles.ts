import { tv } from '#/utils/tv.js';

// As the prototype's search and command-menu keys: a thin box in the divider's
// colour, no fill of its own, so it reads the same on the page and in the sidebar.
export const kbdStyles = tv({
  base: 'pointer-events-none inline-flex h-5 min-w-5 items-center justify-center rounded-sm border border-neutral px-1 font-sans text-xs font-medium text-neutral-muted select-none',
});
