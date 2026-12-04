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
    // Back to the end, at the bottom's middle over the content: in while the view is away from
    // the end (ui-sdk's data-visible), and inert and gone otherwise.
    scrollToEnd: [
      'absolute bottom-3 left-1/2 z-10 flex size-control-md -translate-x-1/2 items-center justify-center rounded-full',
      'border border-neutral bg-surface-overlay text-neutral shadow-raised focus-ring',
      "[&_svg:not([class*='size-'])]:size-icon-md",
      'pointer-events-none translate-y-2 opacity-0 transition-[opacity,translate] duration-fast ease-out',
      'data-visible:pointer-events-auto data-visible:translate-y-0 data-visible:opacity-100',
      'hover:bg-neutral-subtle-hover motion-reduce:transition-none',
    ],
  },
});
