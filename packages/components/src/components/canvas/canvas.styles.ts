import { tv } from '#/utils/tv.js';

export const canvasStyles = tv({
  slots: {
    // `overflow-clip`, not `hidden`: a hidden frame still scrolls when the browser brings
    // something into view, and the whole world jumps. The pane takes those scrolls instead.
    // Printed, the world stands in the page's flow at full size; the frame clips the pane's
    // far-off spacer, which would otherwise make pages of nothing.
    root: [
      'relative cursor-grab touch-none overflow-clip rounded-xl border border-neutral bg-surface-muted active:cursor-grabbing',
      'print:h-auto print:cursor-auto print:border-0 print:bg-transparent',
    ],
    // Fills the frame and lets presses through to it. Scrolled by the browser only, to bring a
    // focused item or a found word into view, which the viewport turns into a move.
    pane: [
      'pointer-events-none absolute inset-0 touch-none [scrollbar-width:none] overflow-scroll',
      'print:static print:overflow-visible',
    ],
    // One transform for everything on it (ui-sdk writes it). It glides only on the app's own
    // moves (`data-glide`): to a node, a fit, a branch kept in place; the hand moves it at once.
    world: [
      'pointer-events-auto absolute top-0 left-0',
      'data-glide:transition-transform data-glide:duration-200 data-glide:ease-out motion-reduce:transition-none',
      'print:static print:transform-none!',
    ],
    minimap: 'cursor-pointer touch-none',
    minimapView:
      'fill-none stroke-(--border-color-primary) stroke-2 [vector-effect:non-scaling-stroke]',
    zoom: 'tabular-nums',
    // Over the page, where the pointer is (core moves it); not something under the pointer.
    dragPreview: 'pointer-events-none fixed top-0 left-0 z-50 print:hidden',
  },
});
