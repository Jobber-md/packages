import { tv } from '#/utils/tv.js';

/**
 * Items put in order. An item shows its state, which a row's own look can build on: picked up
 * with the keys, an outline; dragged, a faint place-holder where it will land, while its copy
 * follows the pointer, raised.
 */
export const sortableStyles = tv({
  slots: {
    item: [
      'rounded-md',
      'data-moving:not-data-dragging:outline-2 data-moving:not-data-dragging:outline-offset-1 data-moving:not-data-dragging:outline-focus data-moving:not-data-dragging:outline-solid',
      'data-dragging:opacity-40',
      'data-drag-preview:shadow-overlay',
    ],
    // A grip beside the row's text. A finger on it drags rather than scrolls the page; a tap
    // within 44px on a touch screen.
    handle: [
      'tap-target relative inline-flex shrink-0 items-center justify-center rounded-sm text-neutral-subtle',
      'cursor-grab touch-none select-none active:cursor-grabbing',
      'focus-ring hover:text-neutral disabled:cursor-default disabled:opacity-disabled',
      "[&_svg:not([class*='size-'])]:size-icon-md",
    ],
  },
});
