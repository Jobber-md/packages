import { tv } from '#/utils/tv.js';

/**
 * The button that opens the command menu (`command/`): apart from the menu, so a page that
 * shows the button doesn't load the menu's dialog and listbox until it is wanted
 *.
 */
export const commandTriggerStyles = tv({
  slots: {
    // Looks like the search field and opens the menu. Part of the shell, not a form: the
    // sidebar panel's material (surface and a slight lift, no border) rather than a
    // field's frame, which in the header would be its strongest line. It is known by its
    // icon, its text and its key.
    // The hover is an ink over the surface, drawn as a background image on its colour: as
    // the colour itself it would show the grey page through instead of the white, and as a
    // layer that fades in Chrome redraws the text above it, which then seems to jump.
    root: [
      'relative inline-flex h-control-md w-search min-w-0 shrink items-center gap-2 overflow-hidden rounded-md bg-surface ps-2 pe-1.5 text-md text-neutral-subtle select-none',
      'transition-colors duration-fast ease-out hover:text-neutral-muted',
      'hover:bg-[linear-gradient(var(--bg-neutral-subtle-hover),var(--bg-neutral-subtle-hover))]',
      "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-icon-md",
      'disabled:pointer-events-none disabled:opacity-disabled',
      'focus-ring',
    ],
    // Takes the room that is left, so the key stands at the end.
    placeholder: 'min-w-0 flex-1 truncate text-start',
  },
  variants: {
    // `raised` for a grey page or the sidebar: white with a slight lift. `outline` for a white
    // bar, where a white button without a line can't be seen until the pointer is on it:
    // the field's frame.
    variant: {
      raised: { root: 'shadow-raised' },
      outline: { root: 'border border-control hover:border-control-hover' },
    },
  },
  defaultVariants: { variant: 'raised' },
});
