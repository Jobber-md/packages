import { tv } from '#/utils/tv.js';

/**
 * A tree's rows. The focus stays on the item, whose own background would cover its children
 * too, so a row is its label: the hover, the chosen one and the keyboard's ring are the
 * label's, of the item focused (`>`: not the labels of the items inside it). The label is
 * indented by the item's depth (`--tree-level`, 1 at the top); the indicator turns with its
 * branch, and the group animates its height (`--tree-group-height`), clipped rather than
 * hidden: a row scrolled into view as its branch opens moves the page, not the group.
 */
export const treeStyles = tv({
  slots: {
    root: 'flex flex-col text-md text-neutral',
    item: [
      'outline-none',
      '[&:focus-visible>[data-slot=tree-label]]:outline-2 [&:focus-visible>[data-slot=tree-label]]:-outline-offset-2 [&:focus-visible>[data-slot=tree-label]]:outline-focus [&:focus-visible>[data-slot=tree-label]]:outline-solid',
      '[&>[data-slot=tree-group]]:h-(--tree-group-height) [&>[data-slot=tree-group]]:overflow-clip [&>[data-slot=tree-group]]:transition-[height] [&>[data-slot=tree-group]]:duration-normal [&>[data-slot=tree-group]]:ease-out motion-reduce:[&>[data-slot=tree-group]]:transition-none',
      '[&>[data-slot=tree-group]]:data-ending-style:h-0 [&>[data-slot=tree-group]]:data-starting-style:h-0',
    ],
    // A leaf's room for the chevron its branches have, so the labels line up.
    leaf: 'size-6 shrink-0',
    label: [
      'flex min-h-11 min-w-0 cursor-default items-center gap-2 rounded-md pe-2 select-none',
      'ps-[calc((var(--tree-level,1)-1)*1.25rem+0.25rem)]',
      'transition-colors duration-150 ease-out hover:bg-neutral-subtle',
      'data-current:bg-primary-subtle data-current:font-medium data-selected:bg-primary-subtle',
      'data-disabled:cursor-not-allowed data-disabled:opacity-disabled',
      // The indicator: a chevron that turns as its branch opens.
      '[&>[data-slot=tree-indicator]]:tap-target [&>[data-slot=tree-indicator]]:relative [&>[data-slot=tree-indicator]]:flex [&>[data-slot=tree-indicator]]:size-6 [&>[data-slot=tree-indicator]]:shrink-0 [&>[data-slot=tree-indicator]]:items-center [&>[data-slot=tree-indicator]]:justify-center [&>[data-slot=tree-indicator]]:rounded-sm [&>[data-slot=tree-indicator]]:text-neutral-subtle',
      '[&>[data-slot=tree-indicator]]:transition-transform [&>[data-slot=tree-indicator]]:duration-normal [&>[data-slot=tree-indicator]]:ease-out motion-reduce:[&>[data-slot=tree-indicator]]:transition-none',
      'rtl:[&>[data-slot=tree-indicator]:not([data-expanded])]:rotate-180 [&>[data-slot=tree-indicator][data-expanded]]:rotate-90',
      "[&>[data-slot=tree-indicator]_svg:not([class*='size-'])]:size-icon-sm",
    ],
  },
});
