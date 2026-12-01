import { tv } from '#/utils/tv.js';

/*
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
    // The hover is an ink over the surface, on a layer under the content: as the
    // background itself it would show the grey page through instead of the white.
    root: [
      'relative isolate inline-flex h-control-md w-search min-w-0 shrink items-center gap-2 overflow-hidden rounded-md bg-surface ps-2 pe-1.5 text-md text-neutral-subtle shadow-raised select-none',
      'transition-colors duration-fast ease-out hover:text-neutral-muted',
      'before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:bg-neutral-subtle-hover before:opacity-0 before:transition-opacity before:duration-fast before:ease-out hover:before:opacity-100',
      "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-icon-md",
      'disabled:pointer-events-none disabled:opacity-disabled',
      'focus-ring',
    ],
    // Takes the room that is left, so the key stands at the end.
    placeholder: 'min-w-0 flex-1 truncate text-start',
  },
});
