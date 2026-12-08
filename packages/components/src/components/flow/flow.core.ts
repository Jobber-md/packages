import {
  bindDrag,
  bindDragPreview,
  connectMessage,
  createChange,
  createConnect,
  createController,
  createLasso,
  createMove,
  createSelection,
  createViewport,
  css,
  definePrimitive,
  dispatch,
  dragThreshold,
  elements,
  live,
  matchesShortcut,
} from '@ui-sdk/core';
import type {
  CanvasRect,
  ChangeDetails,
  ConnectDraft,
  ConnectMessage,
  ConnectReason,
  DragPreview,
  LassoDraft,
  MoveDraft,
  MoveMessage,
  MovePoint,
  MoveReason,
  PrimitiveContext,
  Viewport,
} from '@ui-sdk/core';

import { watchConnectRelease } from '#/sdk/connect-release.js';

/** A point on the canvas, in its own units: CSS pixels at 100%. */
export type FlowPoint = MovePoint;

/** Every node's top left corner on the canvas, by the node's key. */
export type FlowPositions = Record<string, FlowPoint>;

/** The edge of its node a port sits on, which way a wire leaves it. */
export type FlowSide = 'left' | 'right' | 'top' | 'bottom';

/** A port a wire starts from, or one it ends on. */
export type FlowPortType = 'source' | 'target';

/** How an edge runs: straight lines with rounded corners, or a curve. */
export type FlowPathKind = 'smoothstep' | 'bezier';

/** Why the positions changed: a node dropped, nudged with Alt and an arrow, or moved from code. */
export type FlowPositionsReason = MoveReason;

/** Why the selection changed: a press on a node or the empty canvas, a rectangle, the keys, or code. */
export type FlowSelectionReason = 'press' | 'lasso' | 'select-all' | 'escape' | 'imperative';

/** A wire from a source port to a target port, by the ports' keys. */
export interface FlowConnection {
  from: string;
  to: string;
}

/** A wire let go away from every port: where, on the canvas and on screen. */
export interface FlowConnectEnd {
  /** The port it was drawn from. */
  from: string;
  /** Where it was let go, on the canvas. */
  point: FlowPoint;
  /** Where it was let go, in client pixels, for a menu over the page. */
  clientX: number;
  clientY: number;
}

/** A palette item let go over the canvas, or pressed: what it is and where it lands. */
export interface FlowDrop {
  /** The source's value, like the type of step to add. */
  value: string;
  /** Under the pointer when dragged; the middle of the canvas when pressed. */
  point: FlowPoint;
}

/** How a palette item reached the canvas: dragged onto it, or pressed with a click or a key. */
export type FlowDropReason = 'drag' | 'press';

/** What a page or an agent can do with the canvas. */
export interface FlowController {
  /** Shows the nodes `keys`, or every node, whole and centred; no further in than `maxZoom` (100%). */
  fit: (options?: { keys?: string[]; padding?: number; maxZoom?: number }) => boolean;
  /** Brings a node to the middle of the canvas at the zoom it has. */
  center: (key: string) => boolean;
  zoomIn: () => boolean;
  zoomOut: () => boolean;
  /** Zooms to a scale, 1 being 100%, around the middle of the canvas. */
  zoomTo: (zoom: number) => boolean;
  /** A point on screen, like a pointer's, on the canvas. */
  toCanvas: (clientX: number, clientY: number) => FlowPoint;
  /** The part of the canvas on screen now. */
  visible: () => CanvasRect;
  /** The pan and the zoom now. */
  getViewport: () => Viewport;
  /** Selects these nodes, and only them. */
  select: (keys: string[]) => boolean;
}

/** A handle for Flow's `controller`: create it once, outside a render. */
export function createFlowController() {
  return createController<FlowController>();
}

export interface FlowOptions {
  positions?: FlowPositions | undefined;
  defaultPositions?: FlowPositions | undefined;
  /** Once nodes are dropped, nudged or moved from code: every position, the moved ones new. */
  onPositionsChange?:
    | ((positions: FlowPositions, details: ChangeDetails<FlowPositionsReason>) => void)
    | undefined;
  /** The selected nodes' keys. */
  selection?: string[] | undefined;
  defaultSelection?: string[] | undefined;
  onSelectionChange?:
    | ((selection: string[], details: ChangeDetails<FlowSelectionReason>) => void)
    | undefined;
  /** Whether a wire can go from the source port `from` to the target port `to`; other nodes' targets by default. */
  canConnect?: ((from: string, to: string) => boolean) | undefined;
  /** A wire let go on a port that takes it. `details.cancel()` takes it back. */
  onConnect?:
    | ((connection: FlowConnection, details: ChangeDetails<ConnectReason>) => void)
    | undefined;
  /** A wire let go away from every port, for asking what to put there. Never one put back with Escape. */
  onConnectEnd?: ((end: FlowConnectEnd) => void) | undefined;
  /** Delete or Backspace on a node: the selection when it holds the node, else the node. */
  onDelete?: ((keys: string[], details: ChangeDetails<'delete-key'>) => void) | undefined;
  /** A `FlowSource` let go over the canvas, or pressed. */
  onSourceDrop?: ((drop: FlowDrop, details: ChangeDetails<FlowDropReason>) => void) | undefined;
  /** Nothing moves, connects or goes: the canvas still pans and zooms, and nodes are selected. */
  locked?: boolean | undefined;
  /** The grid a dropped node lands on, and how far Alt with an arrow nudges it; 1 by default. */
  grid?: number | undefined;
  /** 0.1 by default. */
  minZoom?: number | undefined;
  /** 2 by default. */
  maxZoom?: number | undefined;
  /** What a node is called to a screen reader; its text by default. */
  label?: ((key: string) => string | undefined) | undefined;
  /** What a port is called to a screen reader; its key by default. */
  portLabel?: ((key: string) => string | undefined) | undefined;
  /** What a screen reader hears after a zoom key; ui-sdk's English ("Zoom 150%") by default. */
  zoomMessage?: ((zoom: number) => string) | undefined;
  /** What a screen reader hears after a move; ui-sdk's English by default. */
  moveMessage?: ((message: MoveMessage) => string) | undefined;
  /** What a screen reader hears while a wire is drawn from the keys; ui-sdk's English by default. */
  connectMessage?:
    | ((message: ConnectMessage, label: (key: string) => string) => string)
    | undefined;
  /** What a screen reader hears once a rectangle selects; ui-sdk's English by default. */
  lassoMessage?: ((count: number) => string) | undefined;
  controller?: FlowController | undefined;
}

/** A node: its key, unique. */
export interface FlowNodePart {
  value: string;
}

/** A port: its key, unique across the canvas, the node it's on, its side and what it does. */
export interface FlowPortPart {
  value: string;
  node: string;
  side: FlowSide;
  type: FlowPortType;
}

/** An edge, its label too: its key, the ports it joins and how it runs. */
export interface FlowEdgePart {
  value: string;
  from: string;
  to: string;
  path: FlowPathKind;
}

/** A node's toolbar: its node, the side it floats on and how far off; `visible` overrides when. */
export interface FlowNodeToolbarPart {
  value: string;
  side: 'top' | 'bottom';
  offset: number;
  visible?: boolean | undefined;
}

/** A palette item: what it adds. */
export interface FlowSourcePart {
  value: string;
}

/** A box on the canvas, for the minimap. */
export interface FlowBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** What the minimap draws: the nodes, the part of the canvas on screen and the box around both. */
export interface FlowMinimapState {
  nodes: (FlowBox & { key: string; selected: boolean })[];
  view: FlowBox | null;
  box: FlowBox | null;
}

/** A zoom control: what it does. */
export interface FlowZoomPart {
  value: 'in' | 'out' | 'reset' | 'fit';
}

/* A port's middle, from its node's top left on the canvas, and what it is. */
interface MeasuredPort {
  node: string;
  x: number;
  y: number;
  side: FlowSide;
  type: FlowPortType;
}

function initialState(options: FlowOptions) {
  return {
    positions: options.positions ?? options.defaultPositions ?? {},
    selection: options.selection ?? options.defaultSelection ?? [],
    viewport: { x: 0, y: 0, zoom: 1 },
    /** The nodes a pointer drags, and how far. */
    moving: null as MoveDraft | null,
    /** The wire being drawn. */
    connecting: null as ConnectDraft | null,
    /** The selecting rectangle being drawn. */
    lasso: null as LassoDraft | null,
    /** The edge under the pointer, its line or its label. */
    hovered: null as string | null,
    /** The palette item being dragged, and whether it's over the canvas. */
    dropping: null as { value: string; over: boolean } | null,
    /** The surface's size in client pixels, for the minimap. */
    frame: { width: 0, height: 0 },
    ports: {} as Record<string, MeasuredPort>,
    /** Each node's size on the canvas, for fitting it in view. */
    sizes: {} as Record<string, { width: number; height: number }>,
  };
}

type FlowState = ReturnType<typeof initialState>;

const ZOOM_STEP = 1.2;

/* An edge's line and the middle of it, for the label. */
interface EdgeGeometry {
  d: string;
  x: number;
  y: number;
}

interface Anchor extends FlowPoint {
  side: FlowSide;
}

const DIRECTIONS: Record<FlowSide, FlowPoint> = {
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
  top: { x: 0, y: -1 },
  bottom: { x: 0, y: 1 },
};

const OPPOSITE: Record<FlowSide, FlowSide> = {
  left: 'right',
  right: 'left',
  top: 'bottom',
  bottom: 'top',
};

/** How far a wire runs straight out of a port before it turns. */
const OFFSET = 20;

/** The rounding of a stepped wire's corners. */
const RADIUS = 12;

/** Where a port is now on the canvas, its node's drag included. */
function anchorOf(state: FlowState, key: string): Anchor | null {
  const port = state.ports[key];
  const at = port && state.positions[port.node];

  if (!port || !at) {
    return null;
  }

  const moved = state.moving?.keys.includes(port.node) ?? false;

  return {
    x: at.x + port.x + (moved ? (state.moving?.dx ?? 0) : 0),
    y: at.y + port.y + (moved ? (state.moving?.dy ?? 0) : 0),
    side: port.side,
  };
}

const horizontal = (side: FlowSide) => side === 'left' || side === 'right';

const ahead = (from: FlowPoint, to: FlowPoint, side: FlowSide) => {
  const direction = DIRECTIONS[side];
  return (to.x - from.x) * direction.x + (to.y - from.y) * direction.y;
};

/* The corners of a wire of straight lines from `s` to `t`, each leaving its port outward. */
function stepPoints(s: Anchor, t: Anchor): FlowPoint[] {
  const ds = DIRECTIONS[s.side];
  const dt = DIRECTIONS[t.side];
  const so = { x: s.x + ds.x * OFFSET, y: s.y + ds.y * OFFSET };
  const to = { x: t.x + dt.x * OFFSET, y: t.y + dt.y * OFFSET };

  if (horizontal(s.side) === horizontal(t.side)) {
    const across = horizontal(s.side);

    // Facing each other: one turn halfway when there is room, else around through the middle.
    if (s.side === OPPOSITE[t.side]) {
      if (ahead(s, t, s.side) >= 2 * OFFSET) {
        return across
          ? [s, { x: (s.x + t.x) / 2, y: s.y }, { x: (s.x + t.x) / 2, y: t.y }, t]
          : [s, { x: s.x, y: (s.y + t.y) / 2 }, { x: t.x, y: (s.y + t.y) / 2 }, t];
      }

      return across
        ? [s, so, { x: so.x, y: (s.y + t.y) / 2 }, { x: to.x, y: (s.y + t.y) / 2 }, to, t]
        : [s, so, { x: (s.x + t.x) / 2, y: so.y }, { x: (s.x + t.x) / 2, y: to.y }, to, t];
    }

    // The same way: out past the farther port, along, and back in.
    if (across) {
      const x = ds.x > 0 ? Math.max(so.x, to.x) : Math.min(so.x, to.x);
      return [s, { x, y: s.y }, { x, y: t.y }, t];
    }

    const y = ds.y > 0 ? Math.max(so.y, to.y) : Math.min(so.y, to.y);
    return [s, { x: s.x, y }, { x: t.x, y }, t];
  }

  // Across each other: one corner where it's ahead of both ports, else out of each and across.
  const corner = horizontal(s.side) ? { x: t.x, y: s.y } : { x: s.x, y: t.y };

  if (ahead(s, corner, s.side) > 0 && ahead(t, corner, t.side) > 0) {
    return [s, corner, t];
  }

  return horizontal(s.side)
    ? [s, so, { x: so.x, y: to.y }, to, t]
    : [s, so, { x: to.x, y: so.y }, to, t];
}

/* Drops corners that are no corner: a point on the line through its neighbours, or a repeat. */
function simplified(points: FlowPoint[]): FlowPoint[] {
  const kept: FlowPoint[] = [];

  for (const point of points) {
    const last = kept.at(-1);

    if (last && last.x === point.x && last.y === point.y) {
      continue;
    }

    const before = kept.at(-2);

    if (
      last &&
      before &&
      ((before.x === last.x && last.x === point.x) || (before.y === last.y && last.y === point.y))
    ) {
      kept[kept.length - 1] = point;
      continue;
    }

    kept.push(point);
  }

  return kept;
}

const distance = (a: FlowPoint, b: FlowPoint) => Math.hypot(b.x - a.x, b.y - a.y);

const toward = (from: FlowPoint, to: FlowPoint, length: number) => {
  const whole = distance(from, to) || 1;
  return {
    x: from.x + ((to.x - from.x) / whole) * length,
    y: from.y + ((to.y - from.y) / whole) * length,
  };
};

/* The point halfway along the lines. */
function middleOf(points: FlowPoint[]): FlowPoint {
  const lengths = points.slice(1).map((point, index) => distance(points[index] ?? point, point));
  let left = lengths.reduce((sum, length) => sum + length, 0) / 2;

  for (const [index, length] of lengths.entries()) {
    const from = points[index];
    const to = points[index + 1];

    if (from && to && left <= length) {
      return toward(from, to, left);
    }

    left -= length;
  }

  return points[0] ?? { x: 0, y: 0 };
}

const round = (point: FlowPoint) =>
  `${Math.round(point.x * 10) / 10},${Math.round(point.y * 10) / 10}`;

function stepGeometry(s: Anchor, t: Anchor): EdgeGeometry {
  const points = simplified(stepPoints(s, t));
  const first = points[0] ?? s;
  let d = `M${round(first)}`;

  for (let index = 1; index < points.length - 1; index += 1) {
    const before = points[index - 1] ?? first;
    const corner = points[index] ?? first;
    const after = points[index + 1] ?? corner;
    const radius = Math.min(RADIUS, distance(before, corner) / 2, distance(corner, after) / 2);

    d += ` L${round(toward(corner, before, radius))} Q${round(corner)} ${round(toward(corner, after, radius))}`;
  }

  const middle = middleOf(points);
  return { d: `${d} L${round(points.at(-1) ?? t)}`, x: middle.x, y: middle.y };
}

function bezierGeometry(s: Anchor, t: Anchor): EdgeGeometry {
  const bend = (anchor: Anchor, other: FlowPoint) =>
    Math.max(40, Math.abs(horizontal(anchor.side) ? other.x - anchor.x : other.y - anchor.y) / 2);

  const ds = DIRECTIONS[s.side];
  const dt = DIRECTIONS[t.side];
  const c1 = { x: s.x + ds.x * bend(s, t), y: s.y + ds.y * bend(s, t) };
  const c2 = { x: t.x + dt.x * bend(t, s), y: t.y + dt.y * bend(t, s) };

  return {
    d: `M${round(s)} C${round(c1)} ${round(c2)} ${round(t)}`,
    x: (s.x + 3 * c1.x + 3 * c2.x + t.x) / 8,
    y: (s.y + 3 * c1.y + 3 * c2.y + t.y) / 8,
  };
}

function geometryOf(s: Anchor, t: Anchor, kind: FlowPathKind): EdgeGeometry {
  return kind === 'bezier' ? bezierGeometry(s, t) : stepGeometry(s, t);
}

function edgeOf(state: FlowState, props: Omit<FlowEdgePart, 'value'>): EdgeGeometry | null {
  const s = anchorOf(state, props.from);
  const t = anchorOf(state, props.to);
  return s && t ? geometryOf(s, t, props.path) : null;
}

/* The loose wire: from its port to the pointer, or to the port it would land on. */
function wireOf(state: FlowState): string {
  const draft = state.connecting;
  const s = draft && anchorOf(state, draft.from);

  if (!draft || !s) {
    return '';
  }

  const t = (draft.to && anchorOf(state, draft.to)) || {
    x: draft.x,
    y: draft.y,
    side: OPPOSITE[s.side],
  };

  return geometryOf(s, t, 'smoothstep').d;
}

const sameSize = (
  a: { width: number; height: number } | undefined,
  width: number,
  height: number,
) => a?.width === width && a.height === height;

const samePort = (a: MeasuredPort | undefined, b: MeasuredPort) =>
  a?.node === b.node && a.x === b.x && a.y === b.y && a.side === b.side && a.type === b.type;

/* Elements a press on a node leaves alone: its fields, and what asks for it. */
const STATIC = 'input, textarea, select, [contenteditable="true"], [data-flow-static]';

function createApi(context: PrimitiveContext<FlowOptions, FlowState, string>) {
  const change = createChange(context);
  const locked = () => context.options().locked ?? false;

  const viewport = createViewport(context, {
    key: 'viewport',
    surface: () => context.element('surface'),
    minZoom: () => context.options().minZoom ?? 0.1,
    maxZoom: () => context.options().maxZoom ?? 2,
    ...(context.options().zoomMessage
      ? { message: (zoom) => context.options().zoomMessage?.(zoom) ?? '' }
      : {}),
  });

  const nodeKeys = () => elements(context, 'node').map((part) => part.key);

  const selection = createSelection(context, {
    key: 'selection',
    set: (value, details) => change('selection', value, details),
    order: nodeKeys,
    multiple: () => true,
  });

  const move = createMove(context, {
    key: 'positions',
    draft: 'moving',
    set: (value, details) => change('positions', value, details),
    group: (key) => {
      const selected = context.store.get().selection;
      return selected.includes(key) ? selected : [key];
    },
    step: () => context.options().grid ?? 1,
    scale: () => context.store.get().viewport.zoom,
    disabled: locked,
    label: (key) => context.options().label?.(key),
    ...(context.options().moveMessage
      ? { message: (message: MoveMessage) => context.options().moveMessage?.(message) ?? '' }
      : {}),
  });

  const lasso = createLasso(context, {
    slot: 'node',
    draft: 'lasso',
    selected: () => context.store.get().selection,
    set: (keys, details) => change('selection', keys, details),
    ...(context.options().lassoMessage
      ? { message: (count: number) => context.options().lassoMessage?.(count) ?? '' }
      : {}),
  });

  // Whether the wire being drawn went through, for telling a release from a connection.
  let connected = false;

  const connect = createConnect(context, {
    slot: 'port',
    draft: 'connecting',
    canConnect: (from, to) => {
      const { ports } = context.store.get();
      const source = ports[from];
      const target = ports[to];

      return (
        !locked() &&
        source?.type === 'source' &&
        target?.type === 'target' &&
        source.node !== target.node &&
        (context.options().canConnect?.(from, to) ?? true)
      );
    },
    point: (clientX, clientY) => viewport.toCanvas(clientX, clientY),
    label: (key) => context.options().portLabel?.(key) ?? key,
    message: (message, label) =>
      (context.options().connectMessage ?? connectMessage)(message, label),
    connect: (from, to, details) => {
      // dispatch says whether the app took the wire back.
      connected = !dispatch(context, 'onConnect', { from, to }, details);
      return connected;
    },
  });

  /* Reads a node's size and its ports' places off the page, in canvas units. */
  const measure = (node: string) => {
    const el = context.element('node', node);

    if (!el) {
      return;
    }

    const state = context.store.get();
    const box = el.getBoundingClientRect();
    const zoom = state.viewport.zoom;
    const ports = Object.fromEntries(
      Object.entries(state.ports).filter(([, port]) => port.node !== node),
    );
    let changed = Object.keys(ports).length !== Object.keys(state.ports).length;

    for (const part of elements<FlowPortPart>(context, 'port')) {
      if (part.props.node !== node) {
        continue;
      }

      const rect = part.el.getBoundingClientRect();

      const port: MeasuredPort = {
        node,
        x: Math.round(((rect.left + rect.width / 2 - box.left) / zoom) * 10) / 10,
        y: Math.round(((rect.top + rect.height / 2 - box.top) / zoom) * 10) / 10,
        side: part.props.side,
        type: part.props.type,
      };

      changed ||= !samePort(state.ports[part.key], port);
      ports[part.key] = port;
    }

    changed ||= Object.keys(ports).length !== Object.keys(state.ports).length;
    const width = el.offsetWidth;
    const height = el.offsetHeight;

    if (changed || !sameSize(state.sizes[node], width, height)) {
      context.store.set({
        ports: changed ? ports : state.ports,
        sizes: { ...state.sizes, [node]: { width, height } },
      });
    }
  };

  const forget = (node: string) => {
    const { ports, sizes } = context.store.get();
    const { [node]: _gone, ...rest } = sizes;

    context.store.set({
      ports: Object.fromEntries(Object.entries(ports).filter(([, port]) => port.node !== node)),
      sizes: rest,
    });
  };

  /* The box around these nodes, or every node, on the canvas. */
  const boundsOf = (keys?: string[]): CanvasRect | null => {
    const { positions, sizes } = context.store.get();
    const chosen = (keys ?? Object.keys(positions)).filter((key) => positions[key]);

    if (chosen.length === 0) {
      return null;
    }

    const boxes = chosen.map((key) => {
      const at = positions[key] ?? { x: 0, y: 0 };
      const size = sizes[key] ?? { width: 0, height: 0 };
      return { left: at.x, top: at.y, right: at.x + size.width, bottom: at.y + size.height };
    });

    return {
      left: Math.min(...boxes.map((box) => box.left)),
      top: Math.min(...boxes.map((box) => box.top)),
      right: Math.max(...boxes.map((box) => box.right)),
      bottom: Math.max(...boxes.map((box) => box.bottom)),
    };
  };

  const fit: FlowController['fit'] = (options = {}) => {
    const bounds = boundsOf(options.keys);

    return bounds
      ? viewport.fit(bounds, { padding: options.padding ?? 32, maxZoom: options.maxZoom ?? 1 })
      : false;
  };

  const center = (key: string) => {
    const bounds = boundsOf([key]);
    const surface = context.element('surface');

    if (!bounds || !surface) {
      return false;
    }

    const { zoom } = viewport.get();

    return viewport.setViewport({
      x: surface.clientWidth / 2 - ((bounds.left + bounds.right) / 2) * zoom,
      y: surface.clientHeight / 2 - ((bounds.top + bounds.bottom) / 2) * zoom,
      zoom,
    });
  };

  const select = (keys: string[], reason: FlowSelectionReason = 'imperative', event?: Event) =>
    change('selection', keys, { reason, ...(event ? { event } : {}) });

  /* A press on a node: Shift adds it or takes it out; a node outside the selection becomes it. */
  const press = (key: string, event: PointerEvent) => {
    if (event.shiftKey || event.metaKey || event.ctrlKey) {
      selection.toggle(key, { reason: 'press', event });
    } else if (!selection.isSelected(key)) {
      selection.choose(key, { reason: 'press', event });
    }
  };

  const remove = (key: string, event: KeyboardEvent) => {
    const selected = context.store.get().selection;
    const keys = selected.includes(key) ? selected : [key];

    dispatch(context, 'onDelete', keys, { reason: 'delete-key', event });
  };

  /* Draws a wire from a port, and says where it was let go when no port took it. */
  const drawWire = (event: PointerEvent, key: string, el: HTMLElement) => {
    connected = false;
    connect.pointerdown(event, key, el);

    watchConnectRelease(
      event,
      () => connected,
      ({ clientX, clientY }) => {
        dispatch(
          context,
          'onConnectEnd',
          { from: key, point: viewport.toCanvas(clientX, clientY), clientX, clientY },
          { reason: 'release' },
        );
      },
    );
  };

  /* The keyboard's wire starts from the node's first source port. */
  const startWire = (node: string) => {
    const port = elements<FlowPortPart>(context, 'port').find(
      (part) => part.props.node === node && part.props.type === 'source',
    );

    return port ? connect.start(port.key) : false;
  };

  let stopDrag: (() => void) | null = null;
  context.onDestroy(() => stopDrag?.());

  const overSurface = (clientX: number, clientY: number) => {
    const box = context.element('surface')?.getBoundingClientRect();
    return (
      !!box &&
      clientX >= box.left &&
      clientX <= box.right &&
      clientY >= box.top &&
      clientY <= box.bottom
    );
  };

  /* Carries a copy of a palette item with the pointer; let go over the canvas, it's dropped there. */
  const dragSource = (event: PointerEvent, value: string, el: HTMLElement) => {
    let preview: DragPreview | null = null;
    stopDrag?.();

    stopDrag = bindDrag(el, event, {
      threshold: dragThreshold,
      cancelOnEscape: true,
      onStart: () => {
        preview = bindDragPreview(el, { x: event.clientX, y: event.clientY });
        context.store.set({ dropping: { value, over: false } });
      },
      onMove: ({ x, y }) => {
        preview?.move(x, y);
        const over = overSurface(x, y);

        if (context.store.get().dropping?.over !== over) {
          context.store.set({ dropping: { value, over } });
        }
      },
      onEnd: (end, canceled) => {
        stopDrag = null;
        context.store.set({ dropping: null });

        if (!preview) {
          return;
        }

        preview.remove();

        if (!canceled && overSurface(end.clientX, end.clientY)) {
          dispatch(
            context,
            'onSourceDrop',
            { value, point: viewport.toCanvas(end.clientX, end.clientY) },
            { reason: 'drag', event: end },
          );
        }
      },
    });
  };

  /* A pressed palette item lands in the middle of what's on screen. */
  const dropInView = (value: string, event?: Event) => {
    const view = viewport.visible();
    const point = {
      x: Math.round((view.left + view.right) / 2),
      y: Math.round((view.top + view.bottom) / 2),
    };

    dispatch(
      context,
      'onSourceDrop',
      { value, point },
      { reason: 'press', ...(event ? { event } : {}) },
    );
  };

  const minimapOf = (state: FlowState): FlowMinimapState => {
    const nodes = Object.entries(state.positions).flatMap(([key, at]) => {
      const size = state.sizes[key];
      return size ? [{ key, ...at, ...size, selected: state.selection.includes(key) }] : [];
    });

    const { viewport: at, frame } = state;
    const view =
      frame.width > 0
        ? {
            x: -at.x / at.zoom,
            y: -at.y / at.zoom,
            width: frame.width / at.zoom,
            height: frame.height / at.zoom,
          }
        : null;

    const boxes = view ? [...nodes, view] : nodes;

    if (boxes.length === 0) {
      return { nodes, view, box: null };
    }

    const left = Math.min(...boxes.map((box) => box.x));
    const top = Math.min(...boxes.map((box) => box.y));
    const right = Math.max(...boxes.map((box) => box.x + box.width));
    const bottom = Math.max(...boxes.map((box) => box.y + box.height));
    const pad = Math.max(right - left, bottom - top) * 0.05;

    return {
      nodes,
      view,
      box: {
        x: left - pad,
        y: top - pad,
        width: right - left + pad * 2,
        height: bottom - top + pad * 2,
      },
    };
  };

  /* A press on the minimap brings that place to the middle; a drag carries the view with it. */
  const minimapPress = (event: PointerEvent, el: HTMLElement) => {
    const svg = el.querySelector('svg');
    const matrix = svg?.getScreenCTM();

    if (!svg || !matrix) {
      return;
    }

    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    const { frame } = context.store.get();
    const { zoom } = viewport.get();

    viewport.setViewport(
      { x: frame.width / 2 - point.x * zoom, y: frame.height / 2 - point.y * zoom, zoom },
      { reason: 'drag', event },
    );

    stopDrag?.();
    stopDrag = bindDrag(el, event, {
      onMove: ({ movementX, movementY, event: pointer }) => {
        // Canvas units per minimap pixel, read each time: the minimap's box follows the view.
        const scale = svg.getScreenCTM()?.a || 1;
        const factor = viewport.get().zoom / scale;

        viewport.panBy(-movementX * factor, -movementY * factor, {
          reason: 'drag',
          event: pointer,
        });
      },
      onEnd: () => {
        stopDrag = null;
      },
    });
  };

  return {
    viewport,
    selection,
    move,
    lasso,
    connect,
    measure,
    forget,
    press,
    remove,
    drawWire,
    startWire,
    locked,
    edgeOf,
    wireOf,
    hover: (value: string | null) => context.store.set({ hovered: value }),
    fit,
    center,
    zoomIn: () => viewport.zoomBy(ZOOM_STEP),
    zoomOut: () => viewport.zoomBy(1 / ZOOM_STEP),
    zoomTo: (zoom: number) => viewport.zoomTo(zoom),
    toCanvas: (clientX: number, clientY: number) => viewport.toCanvas(clientX, clientY),
    visible: () => viewport.visible(),
    getViewport: () => viewport.get(),
    select: (keys: string[]) => select(keys),
    clear: (reason: FlowSelectionReason, event?: Event) => select([], reason, event),
    selectAll: (event: Event) => select(nodeKeys(), 'select-all', event),
    dragSource,
    dropInView,
    minimapOf,
    minimapPress,
  };
}

/* A press on the canvas itself, not on a node, an edge or a control. */
const onEmpty = (event: Event, el: HTMLElement | null | undefined) =>
  event.target === el ||
  (event.target as Element | null)?.getAttribute('data-slot') === 'flow-content';

/**
 * A canvas of nodes joined by wires: ui-sdk's `createViewport`, `createMove`, `createConnect`,
 * `createSelection` and `createLasso` together, without React; flow.tsx renders it. The app
 * keeps the positions and the edges; the canvas measures each node and its ports itself, so a
 * card of any height has its wires on its ports.
 *
 * ```
 * drag empty canvas     pan; a wheel or two fingers pan too, Ctrl or ⌘ with the wheel zooms
 * Shift + drag          select with a rectangle
 * Space + drag          pan from anywhere, over a node too
 * drag a node           move it, and the selection with it; it lands on the grid
 * drag from a port      draw a wire; near a port that takes it, it snaps on
 * + − 0                 zoom in, out, back to 100%
 * Alt + arrows          nudge the node (Shift: ten steps)
 * Enter on a node       select it alone; Shift + Enter adds it or takes it out
 * C on a node           draw a wire from its first source port: arrows choose, Enter connects
 * Delete, Backspace     onDelete with the node or the selection
 * Escape                put a drag or a wire back; else clear the selection
 * Ctrl or ⌘ + A         select every node
 * ```
 *
 * Every step is said to a screen reader, in the app's words where it passes them. A controller
 * (`createFlowController`) fits, centres and zooms from outside, as an agent does.
 */
export const flow = definePrimitive({
  name: 'flow',
  options: {
    positions: 'value',
    defaultPositions: 'value',
    onPositionsChange: 'callback',
    selection: 'value',
    defaultSelection: 'value',
    onSelectionChange: 'callback',
    canConnect: 'action',
    onConnect: 'callback',
    onConnectEnd: 'callback',
    onDelete: 'callback',
    onSourceDrop: 'callback',
    locked: 'boolean',
    grid: 'number',
    minZoom: 'number',
    maxZoom: 'number',
    label: 'action',
    portLabel: 'action',
    zoomMessage: 'action',
    moveMessage: 'action',
    connectMessage: 'action',
    lassoMessage: 'action',
    controller: 'value',
  },
  controlled: ['positions', 'selection'],
  state: initialState,
  live: ['viewport', 'moving', 'connecting', 'lasso', 'hovered', 'dropping', 'frame'],
  sync: (options: FlowOptions) => ({
    ...(options.positions === undefined ? {} : { positions: options.positions }),
    ...(options.selection === undefined ? {} : { selection: options.selection }),
  }),
  api: createApi,
  agent: { actions: ['select', 'fit', 'zoomTo'] },
  slots: (slot) => ({
    root: slot({}),
    // The frame: it clips the canvas and takes the gestures on its empty space.
    surface: slot({
      attrs: (_state, { api }) => ({
        tabindex: '0',
        'aria-roledescription': 'canvas',
        'data-locked': api.locked() ? '' : undefined,
      }),
      live: live((state) => ({ 'data-drop': state.dropping?.over ? '' : undefined })),
      on: {
        wheel: (event, { api }) => api.viewport.wheel(event),
        pointerdown: (event, { el, api }) => {
          if (!el || !onEmpty(event, el) || event.button !== 0) {
            return;
          }

          if (event.shiftKey) {
            api.lasso.pointerdown(event, el);
          } else {
            api.viewport.pointerdown(event);
          }
        },
        // A press that stayed put: one that panned or drew a rectangle doesn't click.
        click: (event, { el, api, store }) => {
          if (onEmpty(event, el) && !event.shiftKey && store.get().selection.length > 0) {
            api.clear('press', event);
          }
        },
        keydown: (event, { el, api }) => {
          if (event.target !== el) {
            return;
          }

          if (matchesShortcut(event, 'mod+a')) {
            event.preventDefault();
            api.selectAll(event);
          } else if (event.key === 'Escape') {
            api.clear('escape', event);
          } else {
            api.viewport.keydown(event);
          }
        },
      },
      bind: (el, { api, store }) => {
        const unbind = api.viewport.bindPan(el);
        const observer = new ResizeObserver(() =>
          store.set({ frame: { width: el.clientWidth, height: el.clientHeight } }),
        );
        observer.observe(el);

        return () => {
          observer.disconnect();
          unbind();
        };
      },
    }),
    // The dots or lines behind the nodes, which pan and scale with them.
    background: slot({
      attrs: () => ({ 'aria-hidden': 'true' }),
      live: live((state) => ({
        style: css({
          '--flow-x': `${state.viewport.x}px`,
          '--flow-y': `${state.viewport.y}px`,
          '--flow-zoom': String(state.viewport.zoom),
        }),
      })),
    }),
    // What pans and zooms: the nodes and the edges, placed in canvas units.
    content: slot({
      attrs: () => ({ style: css({ position: 'absolute', left: '0', top: '0' }) }),
      live: live((state, { api }) => ({ style: api.viewport.style(state) })),
    }),
    node: slot<FlowNodePart>({
      props: { value: 'string' },
      attrs: (state, { api, key }) => {
        const at = state.positions[key] ?? { x: 0, y: 0 };
        const label = api.locked() ? undefined : 'C draws a wire; Alt with an arrow moves it';

        return {
          tabindex: '0',
          'aria-roledescription': 'node',
          'aria-description': label,
          'data-selected': state.selection.includes(key) ? '' : undefined,
          style: css({ position: 'absolute', left: `${at.x}px`, top: `${at.y}px` }),
        };
      },
      live: live((state, { api, key }) => ({
        'data-dragging': api.move.dragging(state, key) ? '' : undefined,
        'data-lassoed': api.lasso.touches(state, key) ? '' : undefined,
        style: api.move.style(state, key),
      })),
      on: {
        pointerdown: (event, { el, api, key }) => {
          if (!el || event.button !== 0 || (event.target as Element).closest(STATIC)) {
            return;
          }

          api.press(key, event);

          if (!api.locked()) {
            api.move.pointerdown(event, key, el);
          }
        },
        keydown: (event, { el, api, key }) => {
          if (api.connect.active()) {
            api.connect.keydown(event);
            return;
          }

          // Keys meant for a field or a button inside the node stay theirs.
          if (event.target !== el || api.move.keydown(event, key)) {
            return;
          }

          if (!api.locked() && (event.key === 'Delete' || event.key === 'Backspace')) {
            event.preventDefault();
            api.remove(key, event);
          } else if (
            !api.locked() &&
            event.key.toLowerCase() === 'c' &&
            !event.altKey &&
            !event.ctrlKey &&
            !event.metaKey
          ) {
            if (api.startWire(key)) {
              event.preventDefault();
            }
          } else if (event.key === 'Enter') {
            // Space stays the canvas's: held, it pans.
            event.preventDefault();

            if (event.shiftKey) {
              api.selection.toggle(key, { reason: 'press', event });
            } else {
              api.selection.choose(key, { reason: 'press', event });
            }
          } else if (matchesShortcut(event, 'mod+a')) {
            event.preventDefault();
            api.selectAll(event);
          } else if (event.key === 'Escape') {
            api.clear('escape', event);
          } else {
            api.viewport.keydown(event);
          }
        },
        focus: (_event, { el, api }) => {
          if (el) {
            api.viewport.reveal(api.viewport.rectOf(el), { padding: 24 });
          }
        },
      },
      bind: (el, { api, key }) => {
        api.measure(key);
        const observer = new ResizeObserver(() => api.measure(key));
        observer.observe(el);

        return () => {
          observer.disconnect();
          api.forget(key);
        };
      },
    }),
    port: slot<FlowPortPart>({
      props: { value: 'string', node: 'string', side: 'string', type: 'string' },
      attrs: (_state, { props }) => ({
        'aria-hidden': 'true',
        'data-side': props.side,
        'data-type': props.type,
        style: css({ 'touch-action': 'none' }),
      }),
      live: live((state, { api, key }) => ({ 'data-connect': api.connect.role(state, key) })),
      on: {
        pointerdown: (event, { el, api, key, props }) => {
          // A event on a port never moves its node: a wire, or nothing.
          event.stopPropagation();

          if (el && event.button === 0 && props.type === 'source' && !api.locked()) {
            api.drawWire(event, key, el);
          }
        },
      },
      bind: (_el, { api, props }) => {
        api.measure(props.node);
        return () => queueMicrotask(() => api.measure(props.node));
      },
    }),
    // An edge's line, drawn from its ports.
    edge: slot<FlowEdgePart>({
      props: { value: 'string', from: 'string', to: 'string', path: 'string' },
      live: live((state, { api, props }) => ({ d: api.edgeOf(state, props)?.d ?? '' })),
    }),
    // A wider, unseen line over it that takes the pointer, for a label that shows on hover.
    'edge-hit': slot<FlowEdgePart>({
      props: { value: 'string', from: 'string', to: 'string', path: 'string' },
      live: live((state, { api, props }) => ({ d: api.edgeOf(state, props)?.d ?? '' })),
      on: {
        pointerenter: (_event, { api, props }) => api.hover(props.value),
        pointerleave: (_event, { api }) => api.hover(null),
      },
    }),
    // Whatever sits on an edge's middle: its words, a button.
    'edge-label': slot<FlowEdgePart>({
      props: { value: 'string', from: 'string', to: 'string', path: 'string' },
      live: live((state, { api, props }) => {
        const geometry = api.edgeOf(state, props);

        return {
          'data-hovered': state.hovered === props.value ? '' : undefined,
          hidden: geometry ? undefined : '',
          style: geometry
            ? css({
                position: 'absolute',
                left: '0',
                top: '0',
                transform: `translate(${geometry.x}px, ${geometry.y}px) translate(-50%, -50%)`,
              })
            : undefined,
        };
      }),
      on: {
        pointerenter: (_event, { api, props }) => api.hover(props.value),
        pointerleave: (_event, { api }) => api.hover(null),
      },
    }),
    // The wire being drawn.
    wire: slot({
      live: live((state, { api }) => ({ d: api.wireOf(state) })),
    }),
    lasso: slot({
      attrs: () => ({ 'aria-hidden': 'true' }),
      live: live((state, { api }) => ({ style: api.lasso.style(state) })),
    }),
    // Over its node, the selected one alone, at the same size whatever the zoom.
    'node-toolbar': slot<FlowNodeToolbarPart>({
      props: { value: 'string', side: 'string', offset: 'number', visible: 'value' },
      present: (state, { api, props }) =>
        props.visible ??
        (state.selection.length === 1 &&
          state.selection[0] === props.value &&
          !api.move.dragging(state, props.value)),
      attrs: (_state, { props }) => ({
        'data-flow-static': '',
        'data-side': props.side,
        style: css({
          position: 'absolute',
          left: '50%',
          [props.side === 'top' ? 'bottom' : 'top']: '100%',
          'transform-origin': `${props.side === 'top' ? 'bottom' : 'top'} center`,
        }),
      }),
      live: live((state, { props }) => {
        const zoom = state.viewport.zoom;
        const shift = ((props.side === 'top' ? -1 : 1) * props.offset) / zoom;

        return { style: css({ transform: `translate(-50%, ${shift}px) scale(${1 / zoom})` }) };
      }),
    }),
    // A palette item: dragged onto the canvas, or pressed to land in its middle.
    source: slot<FlowSourcePart>({
      props: { value: 'string' },
      attrs: (_state, { api }) => ({
        type: 'button',
        'aria-disabled': api.locked() ? 'true' : undefined,
        style: css({ 'touch-action': 'none' }),
      }),
      live: live((state, { key }) => ({
        'data-dragging': state.dropping?.value === key ? '' : undefined,
      })),
      on: {
        pointerdown: (event, { el, api, key }) => {
          if (el && event.button === 0 && !api.locked()) {
            api.dragSource(event, key, el);
          }
        },
      },
      press: ({ api, key }, event) => {
        if (!api.locked()) {
          api.dropInView(key, event);
        }
      },
    }),
    minimap: slot<Record<string, never>, FlowMinimapState>({
      props: {},
      attrs: () => ({ 'aria-hidden': 'true', style: css({ 'touch-action': 'none' }) }),
      state: (state, { api }) => api.minimapOf(state),
      on: {
        pointerdown: (event, { el, api }) => {
          // Its own gesture: the canvas under it neither pans nor selects.
          event.stopPropagation();

          if (el && event.button === 0) {
            api.minimapPress(event, el);
          }
        },
      },
    }),
    zoom: slot<FlowZoomPart, { percent: number }>({
      props: { value: 'string' },
      state: (state) => ({ percent: Math.round(state.viewport.zoom * 100) }),
      attrs: () => ({ type: 'button' }),
      press: ({ api, key }) => {
        if (key === 'in') {
          api.zoomIn();
        } else if (key === 'out') {
          api.zoomOut();
        } else if (key === 'reset') {
          api.zoomTo(1);
        } else {
          api.fit();
        }
      },
    }),
  }),
});
