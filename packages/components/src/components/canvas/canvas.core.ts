import {
  announce,
  bindDrag,
  createAutoScroll,
  createRovingFocus,
  createViewport,
  definePrimitive,
  live,
  selects,
  spatialMove,
} from '@ui-sdk/core';
import type { CanvasRect, PrimitiveContext, Viewport } from '@ui-sdk/core';

/*
 * A tree drawn on a canvas, as the org chart is: boxes placed by the app's layout, which
 * the hand moves and zooms. Its behaviour without React, as @ui-sdk/core is to
 * @ui-sdk/react; canvas.tsx renders it.
 *
 * The view is ui-sdk's `createViewport`: one transform on the world, kept in live state, so
 * moving it renders nothing. The wheel zooms around the pointer, as on a map, and Shift with
 * the wheel moves it; a pinch zooms, a press on empty space drags it, and the
 * middle button too. + − 0 zoom from the keyboard while the focus is on the canvas.
 *
 * The world is a tree (WAI-ARIA tree view) and one tab stop:
 *
 *   ↑ ↓ ← → Home End   the item the app's `move` names; without one, the nearest on screen
 *
 * A focused item comes into view by itself: the world sits in a pane the browser scrolls
 * (`bindFindable`), and the viewport turns that scroll into a move. Find in page (Ctrl+F) and
 * a link to an item's id do the same.
 *
 * With `onItemDrop`, an item is dragged onto another (ui-sdk's `bindDrag`): a mouse once it has
 * moved 5 px, so a click stays a click; a finger once it has held still for 250 ms, so a
 * swipe doesn't. The app's `CanvasDragPreview` follows the pointer, the item under it that
 * `canDropItem` allows gets `data-drop-over`, the dragged one `data-dragging`; near the frame's
 * edge the view moves along (`createAutoScroll` on the pane), and Escape puts it back. Only
 * the pointer drags: the keyboard has the app's own way (a menu's "Move").
 */

/** The keys that move between items. */
export type CanvasMoveKey = 'ArrowUp' | 'ArrowDown' | 'ArrowLeft' | 'ArrowRight' | 'Home' | 'End';

const MOVE_KEYS: readonly string[] = [
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Home',
  'End',
] satisfies CanvasMoveKey[];

export interface CanvasOptions {
  /** How far out and in it zooms: 0.1 and 4 by default. */
  minZoom?: number | undefined;
  maxZoom?: number | undefined;
  /** The item an arrow, Home or End goes to from `from`, by its `value`; the nearest on screen without it. */
  move?: ((from: string, key: CanvasMoveKey) => string | undefined) | undefined;
  /** What a screen reader hears after the zoom changes from the keyboard or `zoomBy`. */
  zoomMessage?: ((zoom: number) => string) | undefined;
  /** The frame's size, measured: the app's layout fits into it. */
  onResize?: ((size: { width: number; height: number }) => void) | undefined;
  /**
   * The view moved or zoomed, by the hand or the app: what it shows now. Called on every
   * step of a drag or a glide, so keep it cheap (a state that only changes past a threshold).
   */
  onViewChange?: ((viewport: Viewport) => void) | undefined;
  /** An item dropped on another: nothing drags without it. */
  onItemDrop?: ((key: string, target: string) => void) | undefined;
  /** Whether an item can be picked up; every one by default. */
  canDragItem?: ((key: string) => boolean) | undefined;
  /** Whether `target` takes the dragged `key`; every other item by default. */
  canDropItem?: ((key: string, target: string) => boolean) | undefined;
  /** What a screen reader hears as a drag goes: nothing when it returns `undefined`. */
  dragMessage?: ((message: CanvasDragMessage) => string | undefined) | undefined;
}

/** A step of a drag, for `dragMessage`: picked up, over an item that takes it, put back. */
export interface CanvasDragMessage {
  type: 'grab' | 'over' | 'drop' | 'cancel';
  key: string;
  /** The item it's over, or dropped on. */
  target: string | null;
}

/** What the drag preview's content reads: the item being dragged. */
export interface CanvasDragPreviewState {
  dragging: string | null;
}

/** An item: its key in the tree, unique. */
export interface CanvasItemProps {
  value: string;
}

/** The mini-map: the world's size, in canvas units, as its picture is drawn. */
export interface CanvasMinimapProps {
  width: number;
  height: number;
}

/** What the app does with the view: read it, move it, zoom it. Canvas units for places. */
export interface CanvasActions {
  /** The view now: the world's origin in the frame, in pixels, and its zoom. */
  get(): Viewport;
  /** Moves to a view, within the zoom's bounds; `animate` glides there. */
  show(viewport: Viewport, options?: { animate?: boolean }): void;
  /** Zooms around the frame's middle and says the new zoom to a screen reader. */
  zoomBy(factor: number, options?: { animate?: boolean }): void;
  /** Shows a box of the world whole, as large as `maxZoom` allows (1 by default). */
  fit(rect: CanvasRect, options?: { padding?: number; maxZoom?: number; animate?: boolean }): void;
}

function initialState(_options: CanvasOptions) {
  return {
    viewport: { x: 0, y: 0, zoom: 1 } as Viewport,
    /** The frame's size, for the mini-map's view of it. */
    frame: { width: 0, height: 0 },
    /** The last move glides: the app's own, not the hand's or the browser's. */
    glide: false,
    /** The roving tab stop. */
    focused: null as string | null,
    /** The item being dragged, and the one under it that takes it. */
    drag: null as { key: string; over: string | null } | null,
    /** Where the drag preview's corner is, in the window's pixels. */
    dragAt: { x: 0, y: 0 },
  };
}

type CanvasState = ReturnType<typeof initialState>;

/** Under a press, what isn't empty space: an item, or a control on the world. */
const SOLID = '[data-slot=canvas-item], a, button, input, select, textarea, [role=button]';

/** A control inside an item: a press there is the control's, not a drag. */
const CONTROL = 'a, button, input, select, textarea, [role=button]';

/** How far a mouse moves before it drags, and how long a finger holds first, in px and ms. */
const DRAG_DISTANCE = 5;
const DRAG_HOLD = 250;

/** How far the preview's corner keeps from the pointer, at most: it stays under it. */
const PREVIEW_GRAB = 24;

function createApi(context: PrimitiveContext<CanvasOptions, CanvasState, string>) {
  const { store } = context;
  const spatial = spatialMove();

  // Set by the app's own moves that glide, read once by the next change.
  let gliding = false;

  const zoomText = (zoom: number) =>
    context.options().zoomMessage?.(zoom) ?? `Zoom ${Math.round(zoom * 100)}%`;

  const viewport = createViewport<CanvasState>(context, {
    key: 'viewport',
    surface: () => context.element('root'),
    set: (value, details) => {
      store.set({ viewport: value, glide: gliding && details.reason === 'imperative' });
      context.options().onViewChange?.(value);

      return true;
    },
    minZoom: () => context.options().minZoom ?? 0.1,
    maxZoom: () => context.options().maxZoom ?? 4,
    message: zoomText,
  });

  const roving = createRovingFocus<CanvasState, CanvasItemProps>(context, {
    slot: 'item',
    key: 'focused',
    move: (event, moving) => {
      const move = context.options().move;

      return move ? move(moving.from.key, event.key as CanvasMoveKey) : spatial(event, moving);
    },
  });

  /** On the canvas itself: the frame, its pane or the world, not a control laid over them. */
  function onCanvas(target: EventTarget | null) {
    const world = context.element('world');

    return (
      target instanceof Node &&
      (target === context.element('root') ||
        target === context.element('pane') ||
        Boolean(world?.contains(target)))
    );
  }

  /** Runs one of the app's moves, gliding when it asks to. */
  function glide(animate: boolean | undefined, run: () => void) {
    gliding = animate ?? false;

    try {
      run();
    } finally {
      gliding = false;
    }
  }

  // The pointers of a drag or a pinch: a second finger joins wherever it lands.
  const pointers = new Set<number>();

  // The items' elements, for what lies under a dragging pointer.
  const itemKeys = new WeakMap<Element, string>();
  let stopDrag: (() => void) | undefined;

  context.onDestroy(() => stopDrag?.());

  function say(message: CanvasDragMessage) {
    const text = context.options().dragMessage?.(message);

    if (text) {
      announce(text, { priority: 'assertive' });
    }
  }

  /** The item under a point that takes `key`, if any. */
  function dropAt(key: string, x: number, y: number) {
    const doc = context.element('root')?.ownerDocument;

    for (const hit of doc?.elementsFromPoint(x, y) ?? []) {
      const el = hit.closest('[data-slot=canvas-item]');
      const target = el ? itemKeys.get(el) : undefined;

      if (target !== undefined) {
        const { canDropItem } = context.options();

        return target !== key && (canDropItem?.(key, target) ?? true) ? target : null;
      }
    }

    return null;
  }

  /** A press on an item: it drags once it moves (a mouse) or after a hold (a finger). */
  function itemPointerdown(event: PointerEvent, key: string, el: HTMLElement) {
    const { onItemDrop, canDragItem } = context.options();
    const target = event.target instanceof Element ? event.target : null;
    const control = target?.closest(CONTROL);

    if (
      !onItemDrop ||
      event.button !== 0 ||
      !event.isPrimary ||
      event.defaultPrevented ||
      (control && el.contains(control)) ||
      !(canDragItem?.(key) ?? true)
    ) {
      return;
    }

    stopDrag?.();

    const rect = el.getBoundingClientRect();
    const grab = {
      x: Math.min(event.clientX - rect.left, PREVIEW_GRAB),
      y: Math.min(event.clientY - rect.top, PREVIEW_GRAB),
    };
    let pointer = { x: event.clientX, y: event.clientY };
    let scroller: ReturnType<typeof createAutoScroll> | undefined;
    const page = el.ownerDocument.documentElement;
    const selecting = page.style.userSelect;

    const track = () => {
      const current = store.get().drag;
      const over = dropAt(key, pointer.x, pointer.y);

      if (!current || current.over === over) {
        return;
      }

      store.set({ drag: { key, over } });

      if (over !== null) {
        say({ type: 'over', key, target: over });
      }
    };

    stopDrag = bindDrag(el, event, {
      threshold: DRAG_DISTANCE,
      cancelOnEscape: true,
      onStart: (move) => {
        // A finger that moves before the hold swipes; the chart stays as it is.
        if (event.pointerType !== 'mouse' && move.timeStamp - event.timeStamp < DRAG_HOLD) {
          stopDrag = undefined;

          return false;
        }

        // The press has begun selecting the box's text: a drag selects nothing.
        el.ownerDocument.getSelection()?.removeAllRanges();
        page.style.userSelect = 'none';
        store.set({
          drag: { key, over: null },
          dragAt: { x: move.clientX - grab.x, y: move.clientY - grab.y },
        });
        // Near the frame's edge the pane scrolls, and the viewport moves the world with it.
        scroller = createAutoScroll({ onScroll: track });
        say({ type: 'grab', key, target: null });

        return true;
      },
      onMove: ({ x, y, event: move }) => {
        move.preventDefault();
        pointer = { x, y };
        store.set({ dragAt: { x: x - grab.x, y: y - grab.y } });
        scroller?.update(x, y);
        track();
      },
      onEnd: (_event, canceled) => {
        const current = store.get().drag;

        stopDrag = undefined;
        scroller?.stop();
        page.style.userSelect = selecting;

        if (!current) {
          return;
        }

        store.set({ drag: null });

        if (!canceled && current.over !== null) {
          const { over } = current;

          say({ type: 'drop', key, target: over });
          // Once the press is over: a dialog the drop opens would get its mouseup otherwise.
          setTimeout(() => context.options().onItemDrop?.(key, over));

          return;
        }

        say({ type: 'cancel', key, target: null });
      },
    });
  }

  const actions: CanvasActions = {
    get: () => viewport.get(),
    show: (value, options) => glide(options?.animate, () => viewport.setViewport(value)),
    zoomBy: (factor, options) =>
      glide(options?.animate, () => {
        if (viewport.zoomBy(factor)) {
          announce(zoomText(viewport.get().zoom));
        }
      }),
    fit: (rect, options) =>
      glide(options?.animate, () =>
        viewport.fit(rect, {
          ...(options?.padding === undefined ? {} : { padding: options.padding }),
          ...(options?.maxZoom === undefined ? {} : { maxZoom: options.maxZoom }),
        }),
      ),
  };

  return {
    viewport,
    roving,
    actions,
    itemKeys,
    itemPointerdown,
    /** The wheel zooms around the pointer, as on a map; with Shift it moves the world. */
    wheel(event: WheelEvent) {
      if (!onCanvas(event.target)) {
        return;
      }

      event.preventDefault();

      if (event.shiftKey) {
        // Shift turns a wheel's turn sideways in some browsers: either moves the world.
        viewport.panBy(-(event.deltaX || event.deltaY), 0, { reason: 'wheel', event });

        return;
      }

      // A line of a wheel is about 16 px; a pinch (Ctrl) comes in small steps, so faster.
      const delta = event.deltaMode === 1 ? event.deltaY * 16 : event.deltaY;

      viewport.zoomBy(
        Math.exp(-delta * (event.ctrlKey ? 0.01 : 0.0015)),
        { x: event.clientX, y: event.clientY },
        { reason: 'wheel', event },
      );
    },
    /** A press on empty space drags the world, a second finger pinches it. */
    pointerdown(event: PointerEvent) {
      const target = event.target instanceof Element ? event.target : null;
      const empty = onCanvas(target) && !target?.closest(SOLID);

      if (!empty && pointers.size === 0) {
        return;
      }

      pointers.add(event.pointerId);
      viewport.pointerdown(event);
    },
    released(event: PointerEvent) {
      pointers.delete(event.pointerId);
    },
    /** + − 0 while the focus is on the canvas, not in a field laid over it. */
    keydown(event: KeyboardEvent) {
      if (!event.defaultPrevented && onCanvas(event.target)) {
        viewport.keydown(event);
      }
    },
    itemKeydown(event: KeyboardEvent, el: HTMLElement) {
      const modified = event.altKey || event.ctrlKey || event.metaKey;

      if (event.defaultPrevented || modified || !MOVE_KEYS.includes(event.key)) {
        return;
      }

      // Then cancelled also where nothing lies that way, or the pane would scroll by itself.
      // Not before: the roving focus leaves a key someone has cancelled alone.
      roving.keydown(event, el);
      event.preventDefault();
    },
    /** A press or a drag on the mini-map brings that place to the middle of the frame. */
    minimapMove(event: PointerEvent, svg: SVGSVGElement) {
      const matrix = svg.getScreenCTM();
      const { frame } = store.get();

      if (!matrix) {
        return;
      }

      const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
      const { zoom } = viewport.get();

      viewport.setViewport(
        { x: frame.width / 2 - point.x * zoom, y: frame.height / 2 - point.y * zoom, zoom },
        { reason: 'drag', event },
      );
    },
    measured(width: number, height: number) {
      const { frame } = store.get();

      if (frame.width !== width || frame.height !== height) {
        store.set({ frame: { width, height } });
        context.options().onResize?.({ width, height });
      }
    },
  };
}

type CanvasApi = ReturnType<typeof createApi>;

export const canvas = definePrimitive({
  name: 'canvas',
  options: {
    minZoom: 'number',
    maxZoom: 'number',
    move: 'action',
    zoomMessage: 'action',
    onResize: 'callback',
    onViewChange: 'callback',
    onItemDrop: 'callback',
    canDragItem: 'action',
    canDropItem: 'action',
    dragMessage: 'action',
  },
  state: initialState,
  live: ['viewport', 'frame', 'glide', 'dragAt'],
  api: createApi,
  slots: (slot) => ({
    // The frame: it clips the world and takes the gestures. Not a role: the world is the tree.
    root: slot({
      on: {
        pointerdown: (event, { api }) => api.pointerdown(event as PointerEvent),
        keydown: (event, { api }) => api.keydown(event as KeyboardEvent),
      },
      bind: (el, part) => {
        // Not passive: the page would scroll and zoom along.
        const wheel = (event: WheelEvent) => part.api.wheel(event);
        const released = (event: PointerEvent) => part.api.released(event);
        const sizer = new ResizeObserver(([entry]) => {
          if (entry) {
            part.api.measured(entry.contentRect.width, entry.contentRect.height);
          }
        });

        el.addEventListener('wheel', wheel, { passive: false });
        el.addEventListener('pointerup', released);
        el.addEventListener('pointercancel', released);
        sizer.observe(el);

        return () => {
          el.removeEventListener('wheel', wheel);
          el.removeEventListener('pointerup', released);
          el.removeEventListener('pointercancel', released);
          sizer.disconnect();
        };
      },
    }),
    // What the browser scrolls when it brings something into view: the viewport moves instead.
    pane: slot({
      bind: (el, part) => part.api.viewport.bindFindable(el),
    }),
    world: slot({
      role: 'tree',
      keys: { none: 'Its items handle the keys.' },
      live: live<CanvasState, CanvasApi, object>((state, { api }) => ({
        style: api.viewport.style(state),
        'data-glide': state.glide ? '' : undefined,
      })),
    }),
    item: slot<CanvasItemProps>({
      props: { value: 'string' },
      role: 'treeitem',
      focus: 'roving',
      press: { none: "The app's own keys and buttons: what opening an item does is its own." },
      keys: ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End'],
      selects: selects({ focused: ({ key }) => [key, null] }),
      attrs: (state, part) => ({
        tabindex: part.api.roving.tabIndex(state, part),
        'data-dragging': state.drag?.key === part.key ? '' : undefined,
        'data-drop-over': state.drag?.over === part.key ? '' : undefined,
      }),
      on: {
        keydown: (event, { el, api }) => {
          if (el) {
            api.itemKeydown(event as KeyboardEvent, el);
          }
        },
        pointerdown: (event, { el, api, key }) => {
          if (el) {
            api.itemPointerdown(event as PointerEvent, key, el);
          }
        },
      },
      bind: (el, part) => {
        const unbind = part.api.roving.bind(el, part);

        part.api.itemKeys.set(el, part.key);

        return () => {
          part.api.itemKeys.delete(el);
          unbind();
        };
      },
    }),
    minimap: slot<CanvasMinimapProps>({
      props: { width: 'number', height: 'number' },
      attrs: (_state, part) => ({
        'aria-hidden': 'true',
        viewBox: `0 0 ${part.props.width} ${part.props.height}`,
        preserveAspectRatio: 'xMidYMid meet',
      }),
      on: {
        pointerdown: (event, { el, api }) => {
          if (el instanceof SVGSVGElement) {
            el.setPointerCapture((event as PointerEvent).pointerId);
            api.minimapMove(event as PointerEvent, el);
          }
        },
        pointermove: (event, { el, api }) => {
          if (el instanceof SVGSVGElement && (event as PointerEvent).buttons === 1) {
            api.minimapMove(event as PointerEvent, el);
          }
        },
      },
    }),
    // The part of the world the frame shows, on the mini-map.
    'minimap-view': slot({
      live: live<CanvasState, CanvasApi, object>(({ viewport, frame }) => ({
        x: String(-viewport.x / viewport.zoom),
        y: String(-viewport.y / viewport.zoom),
        width: String(frame.width / viewport.zoom),
        height: String(frame.height / viewport.zoom),
      })),
    }),
    zoom: slot<object, { zoom: number }>({
      state: (state) => ({ zoom: state.viewport.zoom }),
    }),
    // What follows a dragging pointer: the app's own picture of the item, over the page.
    'drag-preview': slot<object, CanvasDragPreviewState>({
      present: (state) => state.drag !== null,
      state: (state) => ({ dragging: state.drag?.key ?? null }),
      attrs: () => ({ 'aria-hidden': 'true' }),
      live: live<CanvasState, CanvasApi, object>(({ dragAt }) => ({
        style: `translate: ${dragAt.x}px ${dragAt.y}px`,
      })),
    }),
  }),
});
