import {
  createChange,
  createController,
  createViewport,
  definePrimitive,
  isRTL,
  live,
} from '@ui-sdk/core';
import type { ChangeDetails, PrimitiveContext, Viewport } from '@ui-sdk/core';

/** What the viewer needs of an image without React: where it loads from, and whether it has a caption. */
export interface ImageViewerSource {
  src: string;
  srcSet?: string | undefined;
  sizes?: string | undefined;
  caption?: unknown;
}

/** What a page or an agent can do with the open viewer: step through the images and zoom. */
export interface ImageViewerController {
  /** The image at `index`, from 0. */
  show: (index: number) => boolean;
  next: () => boolean;
  previous: () => boolean;
  first: () => boolean;
  last: () => boolean;
  zoomIn: () => void;
  zoomOut: () => void;
  /** Back to the whole image. */
  resetZoom: () => void;
  /** The image on show, from 0. */
  getIndex: () => number;
}

/**
 * A handle for the viewer's `viewer` prop, created once outside a render. It reaches the viewer
 * while it is open; to open it, use the dialog's controller.
 */
export function createImageViewerController() {
  return createController<ImageViewerController>();
}

/** Why the image changed: an arrow pressed, a key, a swipe, or code and an agent. */
export type ImageViewerIndexReason = 'trigger-press' | 'keyboard' | 'swipe' | 'imperative';

export interface ImageViewerOptions {
  images?: readonly ImageViewerSource[] | undefined;
  /** The image on show, when the page holds it. */
  index?: number | undefined;
  /** The image it opens on: the thumbnail's pressed. */
  defaultIndex?: number | undefined;
  onIndexChange?:
    | ((index: number, details: ChangeDetails<ImageViewerIndexReason>) => void)
    | undefined;
  /** Next on the last image goes to the first, and back. */
  loop?: boolean | undefined;
  /** How far in it goes, 4× by default; 1 turns zooming off. */
  maxZoom?: number | undefined;
  /** What a screen reader hears after a zoom key; ui-sdk's English ("Zoom 150%") by default. */
  zoomMessage?: ((zoom: number) => string) | undefined;
  /** A press beside the image, which closes the viewer as a backdrop's would. */
  onClose?: ((event: Event) => void) | undefined;
  controller?: ImageViewerController | undefined;
}

type Direction = 'next' | 'previous';

/*
 * What the parts show that comes from the options: in the state, so a part reads the same on the
 * server and in the browser, and follows them as they change.
 */
function fromOptions(options: ImageViewerOptions) {
  const images = options.images ?? [];

  return {
    count: images.length,
    loop: options.loop === true && images.length > 1,
    maxZoom: Math.max(1, options.maxZoom ?? 4),
    captioned: images.map((image) => image.caption != null && image.caption !== false),
  };
}

function initialState(options: ImageViewerOptions) {
  const count = options.images?.length ?? 0;
  const start = options.index ?? options.defaultIndex ?? 0;

  return {
    ...fromOptions(options),
    index: Math.min(Math.max(0, Math.trunc(start)), Math.max(0, count - 1)),
    /** Where the image came from: set only after a step, never on opening. */
    direction: undefined as Direction | undefined,
    viewport: { x: 0, y: 0, zoom: 1 } as Viewport,
    /** The scale, for the zoom buttons, which rest at either end. */
    zoom: 1,
    /** Larger than the screen's fit: a drag pans instead of leading to the next image. */
    zoomed: false,
  };
}

type ImageViewerState = ReturnType<typeof initialState>;

/*
 * A button at rest at an end (the first image's Previous, the zoom at its limit): disabled for
 * a screen reader and to the eye, yet still focusable, so a press that brings it to the end
 * doesn't drop the focus to the page. Its press does nothing there.
 */
function resting(atEnd: boolean) {
  return atEnd ? { 'aria-disabled': 'true', 'data-disabled': '' } : {};
}

/* What is left of a step's rounding, so a zoom back to 1 counts as not zoomed. */
const epsilon = 0.001;

/* What a press may move before it counts as a drag and not a press beside the image. */
const pressSlop = 6;

/* How far a finger must travel sideways for a swipe to the next or previous image. */
const swipeDistance = 48;

/* How far an arrow key pans an image zoomed in. */
const panStep = 48;

function createApi(context: PrimitiveContext<ImageViewerOptions, ImageViewerState, string>) {
  const { store } = context;
  const change = createChange(context);
  const images = () => context.options().images ?? [];
  const count = () => store.get().count;
  const loop = () => store.get().loop;
  const maxZoom = () => store.get().maxZoom;
  // Where a press on the stage began, and whether on the image: a click there that didn't move
  // closes the viewer, a finger that moved sideways steps.
  let press: { x: number; y: number; onImage: boolean } | null = null;

  const viewport = createViewport<ImageViewerState>(context, {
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

      store.set({
        viewport: { x: clamp(value.x, width), y: clamp(value.y, height), zoom: value.zoom },
        zoom: value.zoom,
        zoomed: value.zoom > 1 + epsilon,
      });

      return true;
    },
    message: (zoom) =>
      context.options().zoomMessage?.(zoom) ?? `Zoom ${String(Math.round(zoom * 100))}%`,
  });

  const resetZoom = () => {
    viewport.setViewport({ x: 0, y: 0, zoom: 1 });
  };

  type Details = { reason: ImageViewerIndexReason; event?: Event };

  const go = (to: number, towards: Direction, details: Details = { reason: 'imperative' }) => {
    const total = count();

    if (total === 0 || !Number.isFinite(to)) {
      return false;
    }

    const target = Math.trunc(to);
    const next = loop()
      ? ((target % total) + total) % total
      : Math.min(Math.max(0, target), total - 1);

    if (next === store.get().index) {
      return false;
    }

    resetZoom();
    store.set({ direction: towards });
    change('index', next, details);

    return true;
  };

  const show = (index: number, details?: Details) =>
    go(index, index < store.get().index ? 'previous' : 'next', details);

  const next = (details?: Details) => go(store.get().index + 1, 'next', details);
  const previous = (details?: Details) => go(store.get().index - 1, 'previous', details);
  const first = (details?: Details) => go(0, 'previous', details);
  const last = (details?: Details) => go(count() - 1, 'next', details);

  return {
    viewport,
    show,
    next,
    previous,
    first,
    last,
    /** In or out a step, at the stage's centre, said to a screen reader as a zoom key is. */
    zoomIn: () => viewport.zoomBy(2),
    zoomOut: () => viewport.zoomBy(0.5),
    resetZoom,
    getIndex: () => store.get().index,
    /** A double click: in to 2× under the pointer, or back out to the whole image. */
    toggleAt: (clientX: number, clientY: number) =>
      viewport.zoomTo(
        store.get().zoomed ? 1 : Math.min(2, maxZoom()),
        { x: clientX, y: clientY },
        { reason: 'imperative' },
      ),
    /** The neighbours load ahead, so a step shows its image at once. */
    preload(index: number) {
      for (const neighbour of [images()[index - 1], images()[index + 1]]) {
        if (neighbour) {
          const image = new Image();

          if (neighbour.srcSet) {
            image.srcset = neighbour.srcSet;
          }

          if (neighbour.sizes) {
            image.sizes = neighbour.sizes;
          }

          image.src = neighbour.src;
        }
      }
    },
    /** The keys, wherever focus is in the viewer: the dialog itself too, where it starts. */
    keydown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) {
        return;
      }

      const { zoomed } = store.get();
      const backwards = isRTL(event.currentTarget as Element) ? 'ArrowRight' : 'ArrowLeft';
      const forwards = backwards === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft';
      const details = { reason: 'keyboard' as const, event };

      if (zoomed && (event.key === backwards || event.key === forwards)) {
        viewport.panBy(event.key === 'ArrowLeft' ? panStep : -panStep, 0);
      } else if (zoomed && (event.key === 'ArrowUp' || event.key === 'ArrowDown')) {
        viewport.panBy(0, event.key === 'ArrowUp' ? panStep : -panStep);
      } else if (event.key === backwards) {
        previous(details);
      } else if (event.key === forwards) {
        next(details);
      } else if (event.key === 'Home') {
        first(details);
      } else if (event.key === 'End') {
        last(details);
      } else {
        if (maxZoom() > 1) {
          viewport.keydown(event);
        }

        return;
      }

      event.preventDefault();
    },
    pointerdown(event: PointerEvent) {
      press = {
        x: event.clientX,
        y: event.clientY,
        onImage: event.target === context.element('image'),
      };
      viewport.pointerdown(event);
    },
    /** A finger swiped sideways steps, while the image isn't zoomed in. */
    pointerup(event: PointerEvent) {
      const from = press;

      if (!from || store.get().zoomed || event.pointerType !== 'touch') {
        return;
      }

      const dx = event.clientX - from.x;
      const dy = event.clientY - from.y;

      if (Math.abs(dx) < swipeDistance || Math.abs(dx) < Math.abs(dy)) {
        return;
      }

      press = null;
      const details = { reason: 'swipe' as const, event };

      // The stage's own direction: the event, handed on by a framework, may no longer have its target.
      const stage = context.element('root');

      if (dx < 0 !== (stage instanceof Element && isRTL(stage))) {
        next(details);
      } else {
        previous(details);
      }
    },
    /** A press beside the image that didn't drag closes it, as a backdrop's does. */
    click(event: MouseEvent) {
      const from = press;

      press = null;

      if (
        from &&
        !from.onImage &&
        Math.hypot(event.clientX - from.x, event.clientY - from.y) < pressSlop
      ) {
        context.options().onClose?.(event);
      }
    },
  };
}

type Api = ReturnType<typeof createApi>;

/**
 * The image viewer without React, opened by ui-sdk's dialog (image-viewer.tsx renders it): the
 * image on show and the steps to the others, by its arrows, keys and a swipe; the zoom on
 * ui-sdk's `createViewport` (a canvas's pan and zoom), its transform written straight to the
 * world (live state), so a drag renders nothing; a press beside the image closes it. Its api
 * is what a controller (`createImageViewerController`) and an agent call: `show`, `next`,
 * `previous`, `first`, `last`, `zoomIn`, `zoomOut`, `resetZoom`.
 *
 * ```
 * ← →, Home, End             previous, next, first, last (mirrored right to left)
 * ← → ↑ ↓ zoomed in          pan
 * + − 0                      in, out, back to 100%
 * Ctrl or ⌘ + wheel, pinch   zoom at the pointer
 * wheel, drag                pan, once zoomed in
 * double click               2× under the pointer, or back to the whole image
 * swipe                      previous, next, while not zoomed in
 * ```
 */
export const imageViewer = definePrimitive({
  name: 'image-viewer',
  options: {
    images: 'value',
    index: 'number',
    defaultIndex: 'number',
    onIndexChange: 'callback',
    loop: 'boolean',
    maxZoom: 'number',
    zoomMessage: 'action',
    onClose: 'callback',
    controller: 'value',
  },
  controlled: ['index'],
  state: initialState,
  sync: (options: ImageViewerOptions) => ({
    ...fromOptions(options),
    ...(options.index !== undefined && { index: options.index }),
  }),
  live: ['viewport'],
  api: createApi,
  agent: {
    actions: ['show', 'next', 'previous', 'first', 'last', 'zoomIn', 'zoomOut', 'resetZoom'],
  },
  slots: (slot) => ({
    // The stage: the frame the zoom pans in, and the viewer's named group.
    root: slot<object, { index: number; zoomed: boolean; direction: Direction | undefined }>({
      state: (state) => ({ index: state.index, zoomed: state.zoomed, direction: state.direction }),
      // A group, named where it is rendered (the viewer's `label`).
      attrs: (state) => ({ role: 'group', 'data-zoomed': state.zoomed ? '' : undefined }),
      on: {
        wheel: (event, { api }) => api.viewport.wheel(event as WheelEvent),
        pointerdown: (event, { api }) => api.pointerdown(event as PointerEvent),
        pointerup: (event, { api }) => api.pointerup(event as PointerEvent),
        click: (event, { api }) => api.click(event as MouseEvent),
        dblclick: (event, { api }) => {
          const { clientX, clientY } = event as MouseEvent;

          api.toggleAt(clientX, clientY);
        },
      },
      // The keys from the whole dialog, which holds focus first; the neighbours of each image
      // loaded ahead.
      bind: (el, { api, store }) => {
        const popup = el.closest<HTMLElement>('[data-slot="image-viewer-content"]') ?? el;
        const onKeyDown = (event: KeyboardEvent) => api.keydown(event);
        let shown = -1;

        const follow = () => {
          const { index } = store.get();

          if (index !== shown) {
            shown = index;
            api.preload(index);
          }
        };

        popup.addEventListener('keydown', onKeyDown);
        follow();
        const unsubscribe = store.subscribe(follow);

        return () => {
          popup.removeEventListener('keydown', onKeyDown);
          unsubscribe();
        };
      },
    }),
    // What the zoom moves: as large as the stage at 1.
    world: slot({
      live: live((state: ImageViewerState, { api }: { api: Api }) => ({
        style: api.viewport.style(state),
      })),
    }),
    image: slot({
      attrs: (state) => ({ draggable: 'false', 'data-direction': state.direction }),
    }),
    previous: slot({
      present: (state) => state.count > 1,
      attrs: (state) => ({
        type: 'button',
        ...resting(!(state.loop || state.index > 0)),
      }),
      press: ({ api }, event) => api.previous({ reason: 'trigger-press', ...(event && { event }) }),
    }),
    next: slot({
      present: (state) => state.count > 1,
      attrs: (state) => ({
        type: 'button',
        ...resting(!(state.loop || state.index < state.count - 1)),
      }),
      press: ({ api }, event) => api.next({ reason: 'trigger-press', ...(event && { event }) }),
    }),
    zoomIn: slot({
      present: (state) => state.maxZoom > 1,
      attrs: (state) => ({
        type: 'button',
        ...resting(state.zoom >= state.maxZoom - epsilon),
      }),
      press: ({ api }) => api.zoomIn(),
    }),
    zoomOut: slot({
      present: (state) => state.maxZoom > 1,
      attrs: (state) => ({ type: 'button', ...resting(!state.zoomed) }),
      press: ({ api }) => api.zoomOut(),
    }),
    // Where it is in the group, shown and said on every step.
    counter: slot<object, { index: number; count: number }>({
      state: (state) => ({ index: state.index, count: state.count }),
      attrs: () => ({ 'aria-live': 'polite', 'aria-atomic': 'true' }),
    }),
    caption: slot<object, { index: number }>({
      present: (state) => state.captioned[state.index] === true,
      state: (state) => ({ index: state.index }),
    }),
  }),
});
