'use client';

import { usePart, usePrimitive } from '@ui-sdk/react/primitive';
import type { PartProps } from '@ui-sdk/react/primitive';
import { useImperativeHandle } from 'react';
import type { Ref } from 'react';

import { mergeClass } from '#/utils/cn.js';

import { canvas } from './canvas.core.js';
import type {
  CanvasActions,
  CanvasDragPreviewState,
  CanvasItemProps,
  CanvasMinimapProps,
  CanvasOptions,
} from './canvas.core.js';
import { canvasStyles } from './canvas.styles.js';

const styles = canvasStyles();

/*
 * A tree drawn on a canvas: the frame, the world the app lays its items out on, and the
 * items, one tab stop between them. canvas.core.ts says what it does.
 *
 *   <Canvas actionsRef={actions} move={(from, key) => …} onResize={setSize}>
 *     <CanvasPane>
 *       <CanvasWorld aria-label="…" style={{ width, height }}>
 *         <svg>…lines…</svg>
 *         <CanvasItem value="a" aria-label="…" style={{ transform: … }}>…</CanvasItem>
 *       </CanvasWorld>
 *     </CanvasPane>
 *     …the app's toolbar, over the frame…
 *     <CanvasMinimap width={width} height={height}>
 *       …the items' rects…
 *       <CanvasMinimapView />
 *     </CanvasMinimap>
 *   </Canvas>
 *
 * The app places the items in canvas units and moves the view through `actionsRef`
 * (`show`, `zoomBy`, `fit`). With `onItemDrop` an item drags onto another; `<CanvasDragPreview>`
 * in the frame, its content a function of `{ dragging }`, follows the pointer meanwhile. What is laid over the frame (a toolbar, the mini-map) is outside
 * the pane: the wheel, the keys and a press there are its own.
 */

export interface CanvasProps extends CanvasOptions, PartProps<'div'> {
  /** The app's hold on the view: what it shows, its zoom. */
  actionsRef?: Ref<CanvasActions | null> | undefined;
}

/** The frame: give it a height. Its zoom is said as `zoomMessage` gives it, "Zoom 80%" by default. */
export function Canvas({
  minZoom,
  maxZoom,
  move,
  onResize,
  onViewChange,
  onItemDrop,
  canDragItem,
  canDropItem,
  dragMessage,
  zoomMessage,
  actionsRef,
  className,
  ...props
}: CanvasProps) {
  const handle = usePrimitive(canvas, {
    minZoom,
    maxZoom,
    move,
    onResize,
    onViewChange,
    onItemDrop,
    canDragItem,
    canDropItem,
    dragMessage,
    zoomMessage,
  });

  useImperativeHandle(actionsRef, () => handle.api.actions, [handle]);

  return usePart(
    handle,
    'root',
    {},
    { ...props, className: mergeClass(styles.root(), className) },
    'div',
  );
}

/** What the browser scrolls to bring an item into view; holds only the world. */
export function CanvasPane({ className, ...props }: PartProps<'div'>) {
  return usePart(
    canvas,
    'pane',
    {},
    { ...props, className: mergeClass(styles.pane(), className) },
    'div',
  );
}

/** The world: the tree, as large as the app's layout. Give it an `aria-label`. */
export function CanvasWorld({ className, ...props }: PartProps<'div'>) {
  return usePart(
    canvas,
    'world',
    {},
    { ...props, className: mergeClass(styles.world(), className) },
    'div',
  );
}

/**
 * An item of the tree, placed by the app. Its tree states (`aria-level`, `aria-expanded`…)
 * and its name are the app's; the tab stop and the arrows are the canvas's.
 */
export function CanvasItem({ value, ...props }: CanvasItemProps & Omit<PartProps<'div'>, 'value'>) {
  return usePart(canvas, 'item', { value }, props, 'div');
}

/** The world in small, `width` × `height` canvas units: a press or a drag there moves the view. */
export function CanvasMinimap({
  width,
  height,
  className,
  ...props
}: CanvasMinimapProps & PartProps<'svg'>) {
  return usePart(
    canvas,
    'minimap',
    { width, height },
    { ...props, className: mergeClass(styles.minimap(), className) },
    'svg',
  );
}

/** On the mini-map, the part of the world the frame shows. */
export function CanvasMinimapView({ className, ...props }: PartProps<'rect'>) {
  return usePart(
    canvas,
    'minimap-view',
    {},
    { rx: 12, ...props, className: mergeClass(styles.minimapView(), className) },
    'rect',
  );
}

/** The zoom now, as a percentage: "50%". Only this part renders again as it changes. */
export function CanvasZoom({ className, ...props }: Omit<PartProps<'span'>, 'children'>) {
  return usePart(
    canvas,
    'zoom',
    {},
    {
      ...props,
      className: mergeClass(styles.zoom(), className),
      children: ({ zoom }: { zoom: number }) => `${Math.round(zoom * 100)}%`,
    },
    'span',
  );
}

/** While an item drags, what follows the pointer: `children({ dragging })`, the item's key. */
export function CanvasDragPreview({
  className,
  ...props
}: PartProps<'div', CanvasDragPreviewState>) {
  return usePart(
    canvas,
    'drag-preview',
    {},
    { ...props, className: mergeClass(styles.dragPreview(), className) },
    'div',
  );
}
