import { tv } from '#/utils/tv.js';

/**
 * A canvas of nodes and wires. The canvas fills its box and grabs while it pans; a node shows
 * when it's selected, taken by a rectangle or carried; a port lights up while a wire can land
 * on it; an edge takes a tone, dashes and weight; the controls and the minimap float in a corner.
 */
export const diagramStyles = tv({
  slots: {
    surface: [
      'relative isolate h-full w-full touch-none overflow-clip outline-none select-none',
      'data-panning:cursor-grabbing',
      // A palette item over it, about to land.
      'data-drop:outline-2 data-drop:-outline-offset-2 data-drop:outline-primary data-drop:outline-solid',
    ],
    // Scaled with the canvas through the variables the canvas sets on it as it pans.
    background: [
      'pointer-events-none absolute inset-0 -z-10',
      '[background-position:var(--diagram-x,0)_var(--diagram-y,0)]',
      '[background-size:calc(var(--diagram-gap)*var(--diagram-zoom,1))_calc(var(--diagram-gap)*var(--diagram-zoom,1))]',
    ],
    node: [
      'rounded-lg outline-none',
      'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus focus-visible:outline-solid',
      'data-dragging:z-20 data-dragging:cursor-grabbing',
    ],
    // A dot on its node's edge, half outside it. `data-connect`: `candidate` while a wire can
    // land on it, `target` while it would.
    port: [
      'absolute z-10 size-2.5 rounded-full border border-neutral bg-surface',
      'transition-[scale,background-color,border-color] duration-150 ease-out',
      'data-[type=source]:cursor-crosshair',
      'data-[connect=candidate]:border-primary',
      'data-[connect=target]:scale-150 data-[connect=target]:border-primary data-[connect=target]:bg-primary',
      'data-[connect=source]:border-primary data-[connect=source]:bg-primary',
    ],
    // Each edge's own drawing, as large as the canvas, under the nodes; only its line takes the pointer.
    edge: 'pointer-events-none absolute top-0 left-0 size-px overflow-visible',
    edgePath: 'fill-none stroke-current [stroke-width:1.5] [vector-effect:non-scaling-stroke]',
    edgeHit: '[pointer-events:stroke] fill-none stroke-transparent [stroke-width:16]',
    edgeLabel: 'z-10 whitespace-nowrap',
    wire: 'fill-none stroke-primary [stroke-width:1.5] [stroke-dasharray:5_4]',
    lasso:
      'pointer-events-none absolute z-30 rounded-sm border border-primary bg-primary-subtle/50',
    controls: 'absolute z-30 shadow-raised',
    nodeToolbar: [
      'z-30 w-max shadow-raised',
      'transition-opacity duration-150 ease-out starting:opacity-0',
    ],
    source: [
      'cursor-grab touch-none select-none',
      'aria-disabled:cursor-not-allowed aria-disabled:opacity-50 data-dragging:opacity-50',
    ],
    minimap: [
      'absolute z-30 h-32 w-48 overflow-hidden rounded-lg border border-neutral bg-surface shadow-raised',
      'cursor-pointer max-md:hidden',
    ],
    minimapCanvas: 'size-full',
    minimapNode: [
      'fill-(--background-color-neutral) [fill-opacity:0.3]',
      'data-selected:fill-(--background-color-primary) data-selected:[fill-opacity:1]',
    ],
    minimapView: [
      'fill-(--background-color-primary-subtle) [fill-opacity:0.4]',
      'stroke-(--border-color-primary) [stroke-width:1.5] [vector-effect:non-scaling-stroke]',
    ],
    zoomReset: 'w-12 px-0 text-xs tabular-nums',
    dragPreview: 'z-50 w-max opacity-90',
  },
  variants: {
    background: {
      dots: {
        background:
          'bg-[radial-gradient(circle,var(--border-color-neutral)_1px,transparent_1.5px)] [--diagram-gap:20px]',
      },
      lines: {
        background:
          'bg-[linear-gradient(to_right,var(--border-color-neutral)_1px,transparent_1px),linear-gradient(to_bottom,var(--border-color-neutral)_1px,transparent_1px)] opacity-60 [--diagram-gap:24px]',
      },
      none: { background: 'hidden' },
    },
    side: {
      left: { port: 'top-1/2 left-0 -translate-1/2' },
      right: { port: 'top-1/2 right-0 translate-x-1/2 -translate-y-1/2' },
      top: { port: 'top-0 left-1/2 -translate-1/2' },
      bottom: { port: 'bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2' },
    },
    tone: {
      neutral: { edge: 'text-neutral-subtle' },
      primary: { edge: 'text-primary' },
      success: { edge: 'text-success' },
      warning: { edge: 'text-warning' },
      danger: { edge: 'text-danger' },
      info: { edge: 'text-info' },
    },
    variant: {
      solid: {},
      dashed: { edgePath: '[stroke-dasharray:4_4]' },
    },
    weight: {
      regular: {},
      strong: { edgePath: '[stroke-width:2.5]' },
    },
    position: {
      'top-left': { controls: 'top-3 left-3', minimap: 'top-3 left-3' },
      'top-right': { controls: 'top-3 right-3', minimap: 'top-3 right-3' },
      'bottom-left': { controls: 'bottom-3 left-3', minimap: 'bottom-3 left-3' },
      'bottom-right': { controls: 'right-3 bottom-3', minimap: 'right-3 bottom-3' },
    },
  },
  defaultVariants: {
    background: 'dots',
    side: 'right',
    tone: 'neutral',
    variant: 'solid',
    weight: 'regular',
    position: 'bottom-left',
  },
});
