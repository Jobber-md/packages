import { tv } from '#/utils/tv.js';

/**
 * A country's flag: 3:2, as tall as a medium icon by default (`className="h-6"` for a larger
 * one), with a hairline inside so a white flag still has an edge. The frame is there from the
 * server render on, so nothing moves when the picture arrives.
 */
export const flagStyles = tv({
  slots: {
    root: [
      'relative inline-block aspect-3/2 h-(--size-icon-md) w-auto shrink-0 overflow-hidden rounded-[2px] bg-surface-muted align-middle',
      'after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:border after:border-neutral',
    ],
    image: 'block size-full object-cover',
  },
});
