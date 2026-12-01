import { tv } from '#/utils/tv.js';

export const sortableStyles = tv({
  slots: {
    // A finger on the handle drags rather than scrolls the page.
    handle: 'cursor-grab touch-none select-none active:cursor-grabbing',
  },
});
