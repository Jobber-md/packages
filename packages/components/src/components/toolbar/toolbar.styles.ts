import { control, pressable } from '#/styles/recipes.js';
import { tv } from '#/utils/tv.js';

export const toolbarStyles = tv({
  slots: {
    root: [
      'flex items-center gap-1 rounded-lg border border-neutral bg-surface p-1',
      'data-[orientation=vertical]:w-fit data-[orientation=vertical]:flex-col',
    ],
    button: [
      'inline-flex h-control-md items-center justify-center gap-2 rounded-md px-control-sm text-md font-medium text-neutral',
      "[&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-icon-md",
      'hover:bg-neutral-subtle-hover active:bg-neutral-subtle-pressed data-pressed:bg-primary-subtle data-pressed:text-primary hover:data-pressed:bg-primary-subtle-hover active:data-pressed:bg-primary-subtle-pressed',
      'data-disabled:pointer-events-none data-disabled:opacity-disabled',
      pressable,
      'focus-ring',
    ],
    link: [
      'inline-flex h-control-md items-center rounded-md px-control-sm text-md font-medium text-neutral-muted hover:text-neutral',
      'focus-ring',
    ],
    // Perpendicular to the toolbar: vertical in a horizontal toolbar and the reverse.
    separator: [
      'mx-1 h-5 border-l border-neutral',
      'data-[orientation=horizontal]:mx-0 data-[orientation=horizontal]:my-1 data-[orientation=horizontal]:h-0 data-[orientation=horizontal]:w-5 data-[orientation=horizontal]:border-t data-[orientation=horizontal]:border-l-0',
    ],
    group: 'flex items-center gap-1 data-[orientation=vertical]:flex-col',
    input: [control, 'w-40'],
  },
});
