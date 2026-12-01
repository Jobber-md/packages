import { tv } from '#/utils/tv.js';

export const scrollAreaStyles = tv({
  slots: {
    root: 'relative overflow-hidden',
    // The root clips overflow, so the ring is drawn inside.
    viewport: [
      'size-full overscroll-contain rounded-[inherit]',
      'focus-ring',
      'focus-visible:-outline-offset-2',
    ],
    // Shown under ui-sdk's data-visible: at once when scrolling starts and quickly on hover;
    // fades out slower, after ui-sdk's pause (scrollHideDelay), so only the hiding waits.
    // Not clickable while hidden.
    scrollbar: [
      'pointer-events-none flex touch-none p-0.5 opacity-0 transition-opacity duration-slow ease-out select-none',
      'data-visible:pointer-events-auto data-visible:opacity-100 data-visible:duration-fast',
      'data-scrolling:transition-none',
      'data-[orientation=horizontal]:h-2.5 data-[orientation=horizontal]:flex-col data-[orientation=vertical]:w-2.5',
    ],
    // The theme's scrollbar colour (Lc 53), the one native scrollbars use too.
    thumb: 'flex-1 rounded-full bg-control',
  },
});
