import { createViewport, definePrimitive, live } from '@ui-sdk/core';
import type { PrimitiveContext, Viewport } from '@ui-sdk/core';

export interface ImageViewerZoomOptions {
  /** How far in it goes, 4× by default; 1 turns zooming off. */
  maxZoom?: number | undefined;
  /** What a screen reader hears after a zoom key; ui-sdk's English ("Zoom 150%") by default. */
  zoomMessage?: ((zoom: number) => string) | undefined;
  /** Once the scale changes, by any means: for the zoom buttons, which rest at either end. */
  onZoomChange?: ((zoom: number) => void) | undefined;
}

function initialState() {
  return {
    viewport: { x: 0, y: 0, zoom: 1 } as Viewport,
    /** Larger than the screen's fit: a drag pans instead of leading to the next image. */
    zoomed: false,
  };
}

type ImageViewerZoomState = ReturnType<typeof initialState>;

/* What is left of a step's rounding, so a zoom back to 1 counts as not zoomed. */
const epsilon = 0.001;

function createApi(
  context: PrimitiveContext<ImageViewerZoomOptions, ImageViewerZoomState, string>,
) {
  const maxZoom = () => Math.max(1, context.options().maxZoom ?? 4);

  const viewport = createViewport<ImageViewerZoomState>(context, {
    key: 'viewport',
    surface: () => context.element('root'),
    minZoom: () => 1,
    maxZoom,
    // The image never leaves the stage: the world, as large as the stage at 1, keeps covering
    // it, so every part of the picture can be reached and nothing beyond it.
    set: (value) => {
      const box = context.element('root')?.getBoundingClientRect();
      const width = box?.width ?? 0;
      const height = box?.height ?? 0;
      const clamp = (at: number, size: number) =>
        Math.min(0, Math.max(size * (1 - value.zoom), at));

      const before = context.store.get().viewport.zoom;

      context.store.set({
        viewport: { x: clamp(value.x, width), y: clamp(value.y, height), zoom: value.zoom },
        zoomed: value.zoom > 1 + epsilon,
      });

      if (value.zoom !== before) {
        context.options().onZoomChange?.(value.zoom);
      }

      return true;
    },
    message: (zoom) =>
      context.options().zoomMessage?.(zoom) ?? `Zoom ${String(Math.round(zoom * 100))}%`,
  });

  return {
    viewport,
    /** Back to the whole image, as a new image or the close start. */
    reset: () => viewport.setViewport({ x: 0, y: 0, zoom: 1 }),
    /** In or out a step, at the stage's centre, said to a screen reader as a zoom key is. */
    zoomBy: (factor: number) => viewport.zoomBy(factor),
    /** A double click: in to 2× under the pointer, or back out to the whole image. */
    toggleAt: (clientX: number, clientY: number) =>
      viewport.zoomTo(
        context.store.get().zoomed ? 1 : Math.min(2, maxZoom()),
        { x: clientX, y: clientY },
        { reason: 'imperative' },
      ),
  };
}

/**
 * The image viewer's zoom, on ui-sdk's `createViewport` (a canvas's pan and zoom) without React;
 * image-viewer.tsx renders it. The stage is the frame and clips; the world inside it moves with one
 * transform, written straight to it (live state), so a drag renders nothing. Zoom is 1 to
 * `maxZoom`, and the image can't be pushed off the stage.
 *
 * ```
 * Ctrl or ⌘ + wheel, pinch   zoom at the pointer
 * wheel, drag                pan, once zoomed in
 * double click               2× under the pointer, or back to the whole image
 * + − 0                      in, out, back to 100% (the image viewer hands them on)
 * ```
 */
export const imageViewerZoom = definePrimitive({
  name: 'image-viewer-stage',
  options: {
    maxZoom: 'number',
    zoomMessage: 'action',
    onZoomChange: 'callback',
  },
  state: initialState,
  live: ['viewport'],
  api: createApi,
  slots: (slot) => ({
    root: slot({
      attrs: (state) => ({ 'data-zoomed': state.zoomed ? '' : undefined }),
      on: {
        wheel: (event, { api }) => api.viewport.wheel(event as WheelEvent),
        pointerdown: (event, { api }) => api.viewport.pointerdown(event as PointerEvent),
        dblclick: (event, { api }) => {
          const { clientX, clientY } = event as MouseEvent;

          api.toggleAt(clientX, clientY);
        },
      },
    }),
    world: slot({
      live: live((state: ImageViewerZoomState, { api }: { api: ReturnType<typeof createApi> }) => ({
        style: api.viewport.style(state),
      })),
    }),
  }),
});
