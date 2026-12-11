import { tv } from '#/utils/tv.js';

/*
 * Kbd is CSS now (kbd.css). This stays for the popups' shortcuts (a dialog's, a drawer's, a
 * popover's, a tooltip's), which draw ui-sdk's shortcut part with a key's classes, until they move
 * to CSS (docs/css-proposal.md, step 3). Until then a change to the look goes in both.
 */
export const kbdStyles = tv({
  base: 'pointer-events-none inline-flex h-5 min-w-5 items-center justify-center rounded-sm border border-neutral px-1 font-sans text-xs font-medium text-neutral-muted select-none',
});
