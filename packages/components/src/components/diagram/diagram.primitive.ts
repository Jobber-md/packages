import {
  announce,
  bindDrag,
  bindDragPreview,
  connectMessage,
  createAutoScroll,
  createChange,
  createConnect,
  createController,
  createLasso,
  createMove,
  createRovingFocus,
  createSelection,
  createViewport,
  css,
  definePrimitive,
  dispatch,
  dragThreshold,
  elements,
  live,
  matchesShortcut,
  spatialMove,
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
  ViewportReason,
} from '@ui-sdk/core';

import { watchConnectRelease } from '#/sdk/connect-release.js';

import type { diagramVariants } from './diagram-variants.js';

/** A point on the canvas, in its own units: CSS pixels at 100%. */
export type DiagramPoint = MovePoint;

/** Every node's top left corner on the canvas, by the node's key. */
export type DiagramPositions = Record<string, DiagramPoint>;

/** The edge of its node a port sits on, which way a wire leaves it. */
export type DiagramSide = (typeof diagramVariants.side)[number];

/** A port a wire starts from, or one it ends on. */
export type DiagramPortType = 'source' | 'target';

/** How an edge runs: straight lines with rounded corners, or a curve. */
export type DiagramPathKind = 'smoothstep' | 'bezier';

/** Why the positions changed: a node dropped, nudged with Alt and an arrow, moved from code, or laid out. */
export type DiagramPositionsReason = MoveReason | 'layout';

/** The keys that move the focus between nodes. */
export type DiagramMoveKey = 'ArrowUp' | 'ArrowDown' | 'ArrowLeft' | 'ArrowRight' | 'Home' | 'End';

/** What the wheel does without a key held: pans the canvas, or zooms it around the pointer. */
export type DiagramWheel = 'pan' | 'zoom';

/** A node as `layout` gets it: its key and its size, measured on the page, in canvas units. */
export interface DiagramLayoutNode {
  key: string;
  width: number;
  height: number;
}

/** An edge as `layout` gets it: its key, the nodes it joins and their ports. */
export interface DiagramLayoutEdge {
  key: string;
  /** The node it starts from. */
  from: string;
  /** The node it ends on. */
  to: string;
  fromPort: string;
  toPort: string;
}

/** Places the nodes: every node's top left corner, by its key. */
export type DiagramLayout = (
  nodes: DiagramLayoutNode[],
  edges: DiagramLayoutEdge[],
) => DiagramPositions;

/** A step of a drag onto another node: picked up, over a node that takes it, dropped, put back. */
export interface DiagramDragMessage {
  type: 'grab' | 'over' | 'drop' | 'cancel';
  /** The node dragged. */
  key: string;
  /** The node it's over, or dropped on. */
  target: string | null;
}

/** What the drag preview's content reads: the node being dragged. */
export interface DiagramDragPreviewState {
  dragging: string | null;
}

/**
 * Where a stepped wire turns: `source` is how far out of its first port the first corner is,
 * `target` how far out of its last port the last one is, in canvas units. A number is the
 * `source`. Wires from one port with the same `source` share their first stretch, and wires
 * into a column of nodes with the same `target` share a line beside the column.
 */
export type DiagramBend = number | { source?: number | undefined; target?: number | undefined };

/** Why the selection changed: a press on a node or the empty canvas, a rectangle, the keys, or code. */
export type DiagramSelectionReason = 'press' | 'lasso' | 'select-all' | 'escape' | 'imperative';

/** A wire from a source port to a target port, by the ports' keys. */
export interface DiagramConnection {
  from: string;
  to: string;
}

/** A wire let go away from every port: where, on the canvas and on screen. */
export interface DiagramConnectEnd {
  /** The port it was drawn from. */
  from: string;
  /** Where it was let go, on the canvas. */
  point: DiagramPoint;
  /** Where it was let go, in client pixels, for a menu over the page. */
  clientX: number;
  clientY: number;
}

/** A palette item let go over the canvas, or pressed: what it is and where it lands. */
export interface DiagramDrop {
  /** The source's value, like the type of step to add. */
  value: string;
  /** Under the pointer when dragged; the middle of the canvas when pressed. */
  point: DiagramPoint;
}

/** How a palette item reached the canvas: dragged onto it, or pressed with a click or a key. */
export type DiagramDropReason = 'drag' | 'press';

/** Where the canvas sits in its frame: its origin's offset from the frame's top left, in CSS pixels, and its scale. */
export type DiagramViewport = Viewport;

/** Why the view moved: the wheel, a drag, a pinch, a zoom key, a focus, a find in page, or code. */
export type DiagramViewReason = ViewportReason;

/**
 * The parts of the frame an overlay covers, in CSS pixels, like a toolbar along the top or a
 * minimap on the right: what `fit` and `center` show goes in the rest.
 */
export interface DiagramInsets {
  top?: number | undefined;
  right?: number | undefined;
  bottom?: number | undefined;
  left?: number | undefined;
}

/** How a move of the view is made: at once by default, or smoothly with `animate`. */
export interface DiagramViewOptions {
  /** Over 300 ms rather than at once; at once anyway with `prefers-reduced-motion`. */
  animate?: boolean | undefined;
}

/** What `fit` shows, and how. */
export interface DiagramFitOptions extends DiagramViewOptions {
  /** The nodes to show; every node by default. */
  keys?: string[] | undefined;
  /** Room around them, inside the insets; 32 by default. */
  padding?: number | undefined;
  /** No further in than this; 1, 100%, by default. */
  maxZoom?: number | undefined;
  insets?: DiagramInsets | undefined;
}

/** How `center` brings a node to the middle. */
export interface DiagramCenterOptions extends DiagramViewOptions {
  /** The zoom to show it at; the one the view has by default. */
  zoom?: number | undefined;
  insets?: DiagramInsets | undefined;
}

/** The frame's size, in CSS pixels. */
export interface DiagramFrame {
  width: number;
  height: number;
}

/** What a page or an agent can do with the canvas. */
export interface DiagramController {
  /**
   * Shows the nodes `keys`, or every node, whole and centred; no further in than `maxZoom`
   * (100%). Asked before the nodes have their sizes on the page, it waits for them.
   */
  fit: (options?: DiagramFitOptions) => boolean;
  /** Brings a node to the middle of the frame, of the part the insets leave, at `zoom` or the one it has. */
  center: (key: string, options?: DiagramCenterOptions) => boolean;
  /**
   * Sets the pan and the zoom as they are, the zoom within `minZoom` and `maxZoom`: for a view
   * of the app's own, like a node kept where it was on screen as its branch opens.
   */
  show: (viewport: DiagramViewport, options?: DiagramViewOptions) => boolean;
  /** The frame's size now: 0 by 0 until it's on the page. */
  frame: () => DiagramFrame;
  zoomIn: () => boolean;
  zoomOut: () => boolean;
  /** Zooms to a scale, 1 being 100%, around the middle of the canvas. */
  zoomTo: (zoom: number) => boolean;
  /** A point on screen, like a pointer's, on the canvas. */
  toCanvas: (clientX: number, clientY: number) => DiagramPoint;
  /** The part of the canvas on screen now. */
  visible: () => CanvasRect;
  /** The pan and the zoom now. */
  getViewport: () => Viewport;
  /** Selects these nodes, and only them. */
  select: (keys: string[]) => boolean;
  /** Moves the focus to a node, and the tab stop with it. */
  focus: (key: string) => void;
  /**
   * Lays the nodes out now with `layout`, or with the diagram's own: for a button that
   * arranges them once, or after something `layout` reads besides the graph has changed.
   */
  layout: (layout?: DiagramLayout) => boolean;
}

/** A handle for Diagram's `controller`: create it once, outside a render. */
export function createDiagramController() {
  return createController<DiagramController>();
}

export interface DiagramOptions {
  positions?: DiagramPositions | undefined;
  defaultPositions?: DiagramPositions | undefined;
  /** Once nodes are dropped, nudged or moved from code: every position, the moved ones new. */
  onPositionsChange?:
    | ((positions: DiagramPositions, details: ChangeDetails<DiagramPositionsReason>) => void)
    | undefined;
  /** The selected nodes' keys. */
  selection?: string[] | undefined;
  defaultSelection?: string[] | undefined;
  onSelectionChange?:
    | ((selection: string[], details: ChangeDetails<DiagramSelectionReason>) => void)
    | undefined;
  /** Whether a wire can go from the source port `from` to the target port `to`; other nodes' targets by default. */
  canConnect?: ((from: string, to: string) => boolean) | undefined;
  /** A wire let go on a port that takes it. `details.cancel()` takes it back. */
  onConnect?:
    | ((connection: DiagramConnection, details: ChangeDetails<ConnectReason>) => void)
    | undefined;
  /** A wire let go away from every port, for asking what to put there. Never one put back with Escape. */
  onConnectEnd?: ((end: DiagramConnectEnd) => void) | undefined;
  /** Delete or Backspace on a node: the selection when it holds the node, else the node. */
  onDelete?: ((keys: string[], details: ChangeDetails<'delete-key'>) => void) | undefined;
  /** A `DiagramSource` let go over the canvas, or pressed. */
  onSourceDrop?:
    | ((drop: DiagramDrop, details: ChangeDetails<DiagramDropReason>) => void)
    | undefined;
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
  /**
   * The node an arrow, Home or End goes to from the node `from`, by its key, like the next one
   * of a tree; the nearest on screen that way without it. `undefined` stays put.
   */
  move?: ((from: string, key: DiagramMoveKey) => string | undefined) | undefined;
  /**
   * What the wheel does: `pan` by default, with Ctrl or ⌘ zooming; `zoom` zooms around the
   * pointer, as a map does, Shift with it pans and Ctrl, ⌘ or a pinch zooms faster.
   */
  wheel?: DiagramWheel | undefined;
  /**
   * A node let go on another one, like a new parent: with it a node is dragged onto another
   * instead of moved about. A mouse drags once it has moved 5 px, a finger once it has held
   * still for 250 ms; Escape puts it back.
   */
  onNodeDrop?: ((key: string, target: string) => void) | undefined;
  /** Whether a node can be picked up for `onNodeDrop`; every one by default. */
  canDragNode?: ((key: string) => boolean) | undefined;
  /** Whether the node `target` takes the dragged `key`; every other node by default. */
  canDropNode?: ((key: string, target: string) => boolean) | undefined;
  /** What a screen reader hears as a node is dragged onto another; English by default, nothing for `undefined`. */
  dragMessage?: ((message: DiagramDragMessage) => string | undefined) | undefined;
  /**
   * Places the nodes, from their sizes measured on the page and the edges: called again when a
   * size or the graph changes, and the nodes glide to their new places (they jump with
   * `prefers-reduced-motion`). The places reach `onPositionsChange` with the reason `layout`.
   */
  layout?: DiagramLayout | undefined;
  /** What a screen reader hears of how a node is used, besides its name; English by default. */
  nodeDescription?: ((key: string) => string | undefined) | undefined;
  /**
   * Positions handed in that differ from the ones the diagram gave (not a drop, a nudge or a
   * `layout`) glide to their new places too, as a layout's do: for an app that lays its tree out
   * itself, as a branch opens or closes. They jump with `prefers-reduced-motion`.
   */
  glide?: boolean | undefined;
  /**
   * On every change of the pan or the zoom: by hand, from the controller, on each frame of a
   * smooth move. It's called often, so an app sets its own state only when it needs to, like
   * once the zoom crosses a threshold.
   */
  onViewChange?:
    | ((viewport: DiagramViewport, details: { reason: DiagramViewReason }) => void)
    | undefined;
  /** Once the frame has its size on the page, and whenever that size changes. */
  onResize?: ((frame: DiagramFrame) => void) | undefined;
  /**
   * The parts of the frame the app's overlays cover, like a toolbar along the top: `fit` and
   * `center` show what they show in the rest, and a node brought into view by its focus, a link
   * to its id or a find in page lands there too. `fit` and `center` take their own.
   */
  insets?: DiagramInsets | undefined;
  controller?: DiagramController | undefined;
}

/** A node: its key, unique, and whether it's an item of a tree (`role="tree"` on the content). */
export interface DiagramNodePart {
  value: string;
  tree?: boolean | undefined;
}

/** A port: its key, unique across the canvas, the node it's on, its side and what it does. */
export interface DiagramPortPart {
  value: string;
  node: string;
  side: DiagramSide;
  type: DiagramPortType;
}

/** An edge, its label too: its key, the ports it joins, how it runs and where it turns. */
export interface DiagramEdgePart {
  value: string;
  from: string;
  to: string;
  path: DiagramPathKind;
  bend?: DiagramBend | undefined;
}

/** A node's toolbar: its node, the side it floats on and how far off; `visible` overrides when. */
export interface DiagramNodeToolbarPart {
  value: string;
  side: 'top' | 'bottom';
  offset: number;
  visible?: boolean | undefined;
}

/** A palette item: what it adds. */
export interface DiagramSourcePart {
  value: string;
}

/** A box on the canvas, for the minimap. */
export interface DiagramBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** What the minimap draws: the nodes, the part of the canvas on screen and the box around both. */
export interface DiagramMinimapState {
  nodes: (DiagramBox & { key: string; selected: boolean })[];
  view: DiagramBox | null;
  box: DiagramBox | null;
}

/** A zoom control: what it does. */
export interface DiagramZoomPart {
  value: 'in' | 'out' | 'reset' | 'fit';
}

/* A port's middle, from its node's top left on the canvas, and what it is. */
interface MeasuredPort {
  node: string;
  x: number;
  y: number;
  side: DiagramSide;
  type: DiagramPortType;
}

function initialState(options: DiagramOptions) {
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
    /** Each node's size on the canvas, for fitting it in view and for `layout`. */
    sizes: {} as Record<string, { width: number; height: number }>,
    /** The node with the tab stop. */
    focused: null as string | null,
    /** The node being dragged onto another, and the one under it that takes it. */
    drag: null as { key: string; over: string | null } | null,
    /** Where the drag preview's corner is, in client pixels. */
    dragAt: { x: 0, y: 0 },
    /** After a layout: where each node glides from, and how far along it is, 0 to 1. */
    glide: null as { from: DiagramPositions; t: number } | null,
  };
}

type DiagramState = ReturnType<typeof initialState>;

const ZOOM_STEP = 1.2;

/* An edge's line and the middle of it, for the label. */
interface EdgeGeometry {
  d: string;
  x: number;
  y: number;
}

interface Anchor extends DiagramPoint {
  side: DiagramSide;
}

const DIRECTIONS: Record<DiagramSide, DiagramPoint> = {
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
  top: { x: 0, y: -1 },
  bottom: { x: 0, y: 1 },
};

const OPPOSITE: Record<DiagramSide, DiagramSide> = {
  left: 'right',
  right: 'left',
  top: 'bottom',
  bottom: 'top',
};

/** How far a wire runs straight out of a port before it turns. */
const OFFSET = 20;

/** The rounding of a stepped wire's corners. */
const RADIUS = 12;

/* How far a node is drawn off its position now: carried by a pointer, or gliding to a new place. */
function shiftOf(state: DiagramState, node: string): DiagramPoint {
  // Off the positions in state, so a node stays put until the app has taken its new place.
  const at = state.positions[node] ?? { x: 0, y: 0 };
  const drawn = drawnAt(state, node, at);

  return state.positions[node] || state.moving?.keys.includes(node)
    ? { x: drawn.x - at.x, y: drawn.y - at.y }
    : { x: 0, y: 0 };
}

/* Where a node is drawn now, `at` being the place it moves or glides to. */
function drawnAt(state: DiagramState, node: string, at: DiagramPoint): DiagramPoint {
  if (state.moving?.keys.includes(node)) {
    return { x: at.x + state.moving.dx, y: at.y + state.moving.dy };
  }

  const from = state.glide?.from[node];

  if (!from || !state.glide) {
    return at;
  }

  // Ease out: quick at first, settling into place.
  const left = (1 - state.glide.t) ** 3;
  return { x: at.x + (from.x - at.x) * left, y: at.y + (from.y - at.y) * left };
}

/** Where a port is now on the canvas, its node's drag and glide included. */
function anchorOf(state: DiagramState, key: string): Anchor | null {
  const port = state.ports[key];
  const at = port && state.positions[port.node];

  if (!port || !at) {
    return null;
  }

  const shift = shiftOf(state, port.node);

  return { x: at.x + port.x + shift.x, y: at.y + port.y + shift.y, side: port.side };
}

const horizontal = (side: DiagramSide) => side === 'left' || side === 'right';

const ahead = (from: DiagramPoint, to: DiagramPoint, side: DiagramSide) => {
  const direction = DIRECTIONS[side];
  return (to.x - from.x) * direction.x + (to.y - from.y) * direction.y;
};

/* The corners of a wire of straight lines from `s` to `t`, each leaving its port outward. */
function stepPoints(s: Anchor, t: Anchor): DiagramPoint[] {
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

/*
 * The corners of a wire that turns where `bend` says: out of `s` to its first corner, across,
 * and into `t` from its last one. Null where that can't be drawn outward from both ports, like
 * a target behind the source's corner: the wire runs as it would without `bend`.
 */
function bentPoints(s: Anchor, t: Anchor, bend: DiagramBend): DiagramPoint[] | null {
  const { source = OFFSET, target = OFFSET } = typeof bend === 'number' ? { source: bend } : bend;
  const ds = DIRECTIONS[s.side];
  const dt = DIRECTIONS[t.side];
  const first = { x: s.x + ds.x * source, y: s.y + ds.y * source };
  const last = { x: t.x + dt.x * target, y: t.y + dt.y * target };

  // Facing each other: across at the first corner.
  if (s.side === OPPOSITE[t.side]) {
    if (ahead(first, t, s.side) <= 0) {
      return null;
    }

    return horizontal(s.side)
      ? [s, first, { x: first.x, y: t.y }, t]
      : [s, first, { x: t.x, y: first.y }, t];
  }

  // Across each other: out to the first corner, along to the line beside the target, and in.
  if (horizontal(s.side) !== horizontal(t.side)) {
    if (ahead(first, last, s.side) <= 0) {
      return null;
    }

    return horizontal(s.side)
      ? [s, first, { x: first.x, y: last.y }, last, t]
      : [s, first, { x: last.x, y: first.y }, last, t];
  }

  return null;
}

/* Drops corners that are no corner: a point on the line through its neighbours, or a repeat. */
function simplified(points: DiagramPoint[]): DiagramPoint[] {
  const kept: DiagramPoint[] = [];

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

const distance = (a: DiagramPoint, b: DiagramPoint) => Math.hypot(b.x - a.x, b.y - a.y);

const toward = (from: DiagramPoint, to: DiagramPoint, length: number) => {
  const whole = distance(from, to) || 1;
  return {
    x: from.x + ((to.x - from.x) / whole) * length,
    y: from.y + ((to.y - from.y) / whole) * length,
  };
};

/* The point halfway along the lines. */
function middleOf(points: DiagramPoint[]): DiagramPoint {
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

const round = (point: DiagramPoint) =>
  `${Math.round(point.x * 10) / 10},${Math.round(point.y * 10) / 10}`;

function stepGeometry(s: Anchor, t: Anchor, bend?: DiagramBend): EdgeGeometry {
  const points = simplified(
    (bend === undefined ? null : bentPoints(s, t, bend)) ?? stepPoints(s, t),
  );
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
  const bend = (anchor: Anchor, other: DiagramPoint) =>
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

function geometryOf(s: Anchor, t: Anchor, kind: DiagramPathKind, bend?: DiagramBend): EdgeGeometry {
  return kind === 'bezier' ? bezierGeometry(s, t) : stepGeometry(s, t, bend);
}

function edgeOf(state: DiagramState, props: Omit<DiagramEdgePart, 'value'>): EdgeGeometry | null {
  const s = anchorOf(state, props.from);
  const t = anchorOf(state, props.to);
  return s && t ? geometryOf(s, t, props.path, props.bend) : null;
}

/* The loose wire: from its port to the pointer, or to the port it would land on. */
function wireOf(state: DiagramState): string {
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
const STATIC = 'input, textarea, select, [contenteditable="true"], [data-diagram-static]';

/* Where a press on a node is its control's, not a drag onto another node. */
const CONTROL = 'a, button, input, select, textarea, [role=button], [data-diagram-static]';

const MOVE_KEYS: readonly string[] = [
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Home',
  'End',
] satisfies DiagramMoveKey[];

/* How far a mouse moves before a node is dragged onto another, and how long a finger holds first, in px and ms. */
const DRAG_DISTANCE = 5;
const DRAG_HOLD = 250;

/* How far the drag preview's corner keeps from the pointer, at most: it stays under it. */
const PREVIEW_GRAB = 24;

/* How long the nodes glide to the places a layout gives them, in ms. */
const GLIDE = 300;

/* The English a screen reader hears as a node is dragged onto another, without `dragMessage`. */
const dragText = (message: DiagramDragMessage, name: (key: string) => string) => {
  const node = name(message.key);
  const target = message.target === null ? '' : name(message.target);

  switch (message.type) {
    case 'grab':
      return `Picked up ${node}`;
    case 'over':
      return `Over ${target}`;
    case 'drop':
      return `${node} dropped on ${target}`;
    default:
      return `${node} put back`;
  }
};

const samePositions = (a: DiagramPositions, b: DiagramPositions | null) =>
  b !== null &&
  Object.keys(a).length === Object.keys(b).length &&
  Object.entries(a).every(([key, at]) => b[key]?.x === at.x && b[key]?.y === at.y);

/* Every side of the insets, 0 where none is given. */
const sides = (insets: DiagramInsets = {}) => ({
  top: insets.top ?? 0,
  right: insets.right ?? 0,
  bottom: insets.bottom ?? 0,
  left: insets.left ?? 0,
});

const reducedMotion = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

function createApi(context: PrimitiveContext<DiagramOptions, DiagramState, string>) {
  const change = createChange(context);
  const locked = () => context.options().locked ?? false;
  // A fit asked for before the nodes were measured, made once they are.
  let waiting: DiagramFitOptions | null = null;
  // The positions the diagram gave last, which `glide` leaves alone when they come back.
  let given: DiagramPositions | null = null;

  /*
   * Every move of the view goes through `set`: it tells the app, it stops a smooth move that
   * something else interrupts, and while `aim` holds it, it only notes where a move would go.
   */
  let aim: { to: DiagramViewport | null } | null = null;
  let animating = false;
  // A smooth move of the view under way, from its first frame to its last.
  let steering = false;
  let viewFrame = 0;
  context.onDestroy(() => cancelAnimationFrame(viewFrame));

  const setView = (value: DiagramViewport, details: { reason: ViewportReason }) => {
    if (aim) {
      aim.to = value;
      return true;
    }

    // The browser's scroll to a node just focused would cut a smooth move short: it waits.
    if (steering && !animating && details.reason === 'focus-in') {
      return false;
    }

    if (!animating) {
      cancelAnimationFrame(viewFrame);
      steering = false;
    }

    context.store.set({ viewport: value });
    context.options().onViewChange?.(value, { reason: details.reason });
    return true;
  };

  const viewport = createViewport(context, {
    key: 'viewport',
    surface: () => context.element('surface'),
    set: setView,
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
    set: (value, details) => {
      given = value;
      return change('positions', value, details);
    },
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

  const spatial = spatialMove();

  // One tab stop for the nodes: the arrows go where the app's `move` says, else the nearest way.
  const roving = createRovingFocus<DiagramState, DiagramNodePart>(context, {
    slot: 'node',
    key: 'focused',
    preferred: (item) => context.store.get().selection.includes(item.key),
    move: (event, moving) => {
      const own = context.options().move;

      if (!own) {
        return spatial(event, moving);
      }

      return event.ctrlKey || event.metaKey
        ? undefined
        : own(moving.from.key, event.key as DiagramMoveKey);
    },
  });

  /* What a node is called: the app's label, its own name, its text. */
  const nameOf = (key: string) => {
    const el = context.element('node', key);

    return (
      context.options().label?.(key) ??
      el?.getAttribute('aria-label') ??
      (el?.textContent?.trim().replace(/\s+/g, ' ') || key)
    );
  };

  /* What a node says of how it's used: the keys that do something with it now. */
  const describe = (key: string) => {
    const own = context.options().nodeDescription;

    if (own) {
      return own(key);
    }

    if (locked() || context.options().onNodeDrop) {
      return undefined;
    }

    const wires = elements<DiagramPortPart>(context, 'port').some(
      (part) => part.props.node === key && part.props.type === 'source',
    );

    return wires ? 'C draws a wire; Alt with an arrow moves it' : 'Alt with an arrow moves it';
  };

  /* The wheel: pans, or zooms around the pointer as a map does; Shift pans, Ctrl zooms faster. */
  const wheel = (event: WheelEvent) => {
    if (context.options().wheel !== 'zoom') {
      viewport.wheel(event);
      return;
    }

    event.preventDefault();

    if (event.shiftKey) {
      // Shift turns a wheel's turn sideways in some browsers: either pans across.
      viewport.panBy(-(event.deltaX || event.deltaY), 0, { reason: 'wheel', event });
      return;
    }

    // A line of a wheel is about 16 px; a pinch (Ctrl) comes in small steps, so faster.
    const unit =
      event.deltaMode === 1
        ? 16
        : event.deltaMode === 2
          ? (context.element('surface')?.clientHeight ?? 1)
          : 1;
    const delta = Math.max(-50, Math.min(50, event.deltaY * unit));
    const fast = event.ctrlKey || event.metaKey;

    viewport.zoomBy(
      Math.exp(-delta * (fast ? 0.01 : 0.0015)),
      { x: event.clientX, y: event.clientY },
      { reason: 'wheel', event },
    );
  };

  const say = (message: DiagramDragMessage) => {
    const own = context.options().dragMessage;
    const text = own ? own(message) : dragText(message, nameOf);

    if (text) {
      announce(text, { priority: 'assertive' });
    }
  };

  /* The node under a point that takes `key`, if any. */
  const dropAt = (key: string, x: number, y: number) => {
    const doc = context.element('surface')?.ownerDocument;

    for (const hit of doc?.elementsFromPoint(x, y) ?? []) {
      const el = hit.closest('[data-slot=diagram-node]');
      const target = el ? elements(context, 'node').find((part) => part.el === el)?.key : undefined;

      if (target !== undefined) {
        const allowed = context.options().canDropNode?.(key, target) ?? true;
        return target !== key && allowed ? target : null;
      }
    }

    return null;
  };

  let stopNodeDrag: (() => void) | null = null;
  context.onDestroy(() => stopNodeDrag?.());

  /*
   * A press on a node, with `onNodeDrop`: it's dragged onto another once a mouse has moved 5 px,
   * so a click stays a click, or once a finger has held still for 250 ms, so a swipe pans.
   */
  const dragNode = (event: PointerEvent, key: string, el: HTMLElement) => {
    const { onNodeDrop, canDragNode } = context.options();
    const control = event.target instanceof Element ? event.target.closest(CONTROL) : null;

    if (
      !onNodeDrop ||
      !event.isPrimary ||
      (control && el.contains(control)) ||
      !(canDragNode?.(key) ?? true)
    ) {
      return;
    }

    stopNodeDrag?.();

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
      const current = context.store.get().drag;
      const over = dropAt(key, pointer.x, pointer.y);

      if (!current || current.over === over) {
        return;
      }

      context.store.set({ drag: { key, over } });

      if (over !== null) {
        say({ type: 'over', key, target: over });
      }
    };

    const release = bindDrag(el, event, {
      threshold: DRAG_DISTANCE,
      cancelOnEscape: true,
      onStart: (moved) => {
        // A finger that moves before the hold pans the canvas, as on empty space.
        if (event.pointerType !== 'mouse' && moved.timeStamp - event.timeStamp < DRAG_HOLD) {
          stopNodeDrag = null;
          queueMicrotask(() => viewport.pointerdown(event));
          return false;
        }

        // The press has begun selecting the node's text: a drag selects nothing.
        el.ownerDocument.getSelection()?.removeAllRanges();
        page.style.userSelect = 'none';
        context.store.set({
          drag: { key, over: null },
          dragAt: { x: moved.clientX - grab.x, y: moved.clientY - grab.y },
        });
        // Near the frame's edge the pane scrolls, and the viewport moves the canvas with it.
        scroller = createAutoScroll({ onScroll: track });
        say({ type: 'grab', key, target: null });
        return true;
      },
      onMove: ({ x, y, event: moved }) => {
        moved.preventDefault();
        pointer = { x, y };
        context.store.set({ dragAt: { x: x - grab.x, y: y - grab.y } });
        scroller?.update(x, y);
        track();
      },
      onEnd: (_event, canceled) => {
        const current = context.store.get().drag;

        stopNodeDrag = null;
        scroller?.stop();
        page.style.userSelect = selecting;

        if (!current) {
          return;
        }

        context.store.set({ drag: null });

        if (!canceled && current.over !== null) {
          const { over } = current;

          say({ type: 'drop', key, target: over });
          // Once the press is over: a dialog the drop opens would get its mouseup otherwise.
          setTimeout(() => context.options().onNodeDrop?.(key, over));
          return;
        }

        say({ type: 'cancel', key, target: null });
      },
    });

    stopNodeDrag = () => {
      release();
      scroller?.stop();
      page.style.userSelect = selecting;

      if (context.store.get().drag) {
        context.store.set({ drag: null });
      }
    };
  };

  let glideFrame = 0;
  context.onDestroy(() => cancelAnimationFrame(glideFrame));

  /*
   * The nodes glide from where they're drawn to their new places; at once with reduced motion.
   * When nothing is drawn away from its place, a glide under way, if any, is left to finish.
   */
  const glideFrom = (before: DiagramPositions, after: DiagramPositions) => {
    const now = context.store.get();
    const from: DiagramPositions = {};

    for (const [key, to] of Object.entries(after)) {
      const at = before[key];

      if (!at) {
        continue;
      }

      // A node cut short goes on from where it's drawn, and so does one still on its way to
      // the place it keeps: the new glide takes over the old one for every node.
      const drawn = drawnAt(now, key, at);

      if (drawn.x !== to.x || drawn.y !== to.y) {
        from[key] = drawn;
      }
    }

    if (Object.keys(from).length === 0) {
      return;
    }

    cancelAnimationFrame(glideFrame);

    if (reducedMotion()) {
      context.store.set({ glide: null });
      return;
    }

    const start = performance.now();
    context.store.set({ glide: { from, t: 0 } });

    const step = (time: number) => {
      // A frame stamped before the start counts as the start.
      const t = Math.min(1, Math.max(0, (time - start) / GLIDE));
      context.store.set({ glide: t < 1 ? { from, t } : null });

      if (t < 1) {
        glideFrame = requestAnimationFrame(step);
      }
    };

    glideFrame = requestAnimationFrame(step);
  };

  /*
   * With `glide`, positions handed in glide from where the nodes were drawn, unless they're the
   * ones the diagram itself gave last (a drop, a nudge, a layout), which move as they always do.
   */
  let seen = context.store.get().positions;

  context.onDestroy(
    context.store.subscribe((_live, _delivered, changed) => {
      if (!changed.includes('positions')) {
        return;
      }

      const before = seen;
      const after = context.store.get().positions;
      seen = after;

      // An app that renders again hands in a new object with the same places: nothing moves.
      if (samePositions(after, before)) {
        return;
      }

      if (context.options().glide && !samePositions(after, given)) {
        glideFrom(before, after);
      }
    }),
  );

  /* The graph as a layout reads it: the measured nodes, and the edges between their ports. */
  const graphOf = () => {
    const { sizes, ports } = context.store.get();
    const keys = nodeKeys();

    if (keys.some((key) => !sizes[key])) {
      return null;
    }

    const nodes = keys.map((key) => ({
      key,
      width: sizes[key]?.width ?? 0,
      height: sizes[key]?.height ?? 0,
    }));

    const edges = elements<DiagramEdgePart>(context, 'edge').flatMap(({ props }) => {
      const from = ports[props.from]?.node;
      const to = ports[props.to]?.node;

      return from && to
        ? [{ key: props.value, from, to, fromPort: props.from, toPort: props.to }]
        : [];
    });

    return { nodes, edges };
  };

  // What the last layout was given, so the same graph isn't laid out twice.
  let laidOut = '';
  let pending = false;

  const runLayout = (layout = context.options().layout, force = false) => {
    const graph = layout ? graphOf() : null;

    if (!layout || !graph) {
      return false;
    }

    const signature = JSON.stringify(graph);

    if (!force && signature === laidOut) {
      return false;
    }

    laidOut = signature;
    const before = context.store.get().positions;
    const after = { ...before, ...layout(graph.nodes, graph.edges) };
    given = after;

    if (JSON.stringify(after) === JSON.stringify(before)) {
      return false;
    }

    // The first layout places the nodes; the ones after it move them.
    const first = graph.nodes.every((node) => !before[node.key]);
    const changed = change('positions', after, { reason: 'layout' });

    if (changed && !first) {
      glideFrom(before, after);
    }

    return changed;
  };

  /* Lays out once the nodes measured in this turn all are, when the diagram has a `layout`. */
  const scheduleLayout = () => {
    if (pending || !context.options().layout) {
      return;
    }

    pending = true;
    queueMicrotask(() => {
      pending = false;
      runLayout();
    });
  };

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

    for (const part of elements<DiagramPortPart>(context, 'port')) {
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
      scheduleLayout();

      // A fit asked for before every node had its size, after the layout that may follow.
      if (waiting && measured()) {
        queueMicrotask(() => {
          const options = waiting;
          waiting = null;

          if (options) {
            fit(options);
          }
        });
      }
    }
  };

  /* Whether every node has its size, and the frame its own. */
  const measured = () => {
    const { sizes } = context.store.get();
    const keys = nodeKeys();

    return keys.length > 0 && keys.every((key) => sizes[key]) && frameOf().width > 0;
  };

  const forget = (node: string) => {
    const { ports, sizes } = context.store.get();
    const { [node]: _gone, ...rest } = sizes;

    context.store.set({
      ports: Object.fromEntries(Object.entries(ports).filter(([, port]) => port.node !== node)),
      sizes: rest,
    });
    scheduleLayout();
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

  /*
   * Moves the view as `go` would, at once, or smoothly from where it is: the middle of what's on
   * screen goes along a straight line and the zoom by equal ratios, so a zoom in doesn't swerve.
   */
  const moveView = (go: () => boolean, animate = false) => {
    cancelAnimationFrame(viewFrame);
    animating = false;
    steering = false;

    if (!animate || reducedMotion()) {
      return go();
    }

    aim = { to: null };
    go();
    const { to } = aim;
    aim = null;

    if (!to) {
      return false;
    }

    const from = viewport.get();
    const { width, height } = frameOf();
    const middle = (view: DiagramViewport) => ({
      x: (width / 2 - view.x) / view.zoom,
      y: (height / 2 - view.y) / view.zoom,
    });
    const a = middle(from);
    const b = middle(to);
    const start = performance.now();

    const step = (time: number) => {
      // A frame stamped before the start counts as the start.
      const t = Math.min(1, Math.max(0, (time - start) / GLIDE));
      const e = 1 - (1 - t) ** 3;
      const zoom = from.zoom * (to.zoom / from.zoom) ** e;
      const x = a.x + (b.x - a.x) * e;
      const y = a.y + (b.y - a.y) * e;

      animating = true;
      viewport.setViewport(
        t < 1 ? { x: width / 2 - x * zoom, y: height / 2 - y * zoom, zoom } : to,
      );
      animating = false;

      if (t < 1) {
        viewFrame = requestAnimationFrame(step);
      } else {
        steering = false;
      }
    };

    steering = true;
    viewFrame = requestAnimationFrame(step);
    return true;
  };

  const frameOf = (): DiagramFrame => {
    const surface = context.element('surface');
    return { width: surface?.clientWidth ?? 0, height: surface?.clientHeight ?? 0 };
  };

  const fit: DiagramController['fit'] = (options = {}) => {
    // Before the nodes have their sizes, it waits for them: a fit as the frame first gets its size.
    if (!measured()) {
      waiting = options;
      return true;
    }

    waiting = null;
    const bounds = boundsOf(options.keys);
    const padding = options.padding ?? 32;
    const inset = sides(options.insets ?? context.options().insets);

    return bounds
      ? moveView(
          () =>
            viewport.fit(bounds, {
              padding: {
                top: inset.top + padding,
                right: inset.right + padding,
                bottom: inset.bottom + padding,
                left: inset.left + padding,
              },
              maxZoom: options.maxZoom ?? 1,
            }),
          options.animate,
        )
      : false;
  };

  const center: DiagramController['center'] = (key, options = {}) => {
    const bounds = boundsOf([key]);
    const { width, height } = frameOf();

    if (!bounds || width === 0) {
      return false;
    }

    const { minZoom = 0.1, maxZoom = 2 } = context.options();
    const zoom = Math.min(maxZoom, Math.max(minZoom, options.zoom ?? viewport.get().zoom));
    const inset = sides(options.insets ?? context.options().insets);
    const middleX = inset.left + (width - inset.left - inset.right) / 2;
    const middleY = inset.top + (height - inset.top - inset.bottom) / 2;

    return moveView(
      () =>
        viewport.setViewport({
          x: middleX - ((bounds.left + bounds.right) / 2) * zoom,
          y: middleY - ((bounds.top + bounds.bottom) / 2) * zoom,
          zoom,
        }),
      options.animate,
    );
  };

  const show: DiagramController['show'] = (to, options = {}) =>
    moveView(() => viewport.setViewport(to), options.animate);

  const select = (keys: string[], reason: DiagramSelectionReason = 'imperative', event?: Event) =>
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
    const port = elements<DiagramPortPart>(context, 'port').find(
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

  const minimapOf = (state: DiagramState): DiagramMinimapState => {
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
    show,
    frame: frameOf,
    /** Whether the view is moving smoothly to where the app steers it. */
    steering: () => steering,
    /** Room around a node its focus brings into view: 24 px, the insets besides. */
    revealPadding: () => {
      const inset = sides(context.options().insets);

      return {
        top: inset.top + 24,
        right: inset.right + 24,
        bottom: inset.bottom + 24,
        left: inset.left + 24,
      };
    },
    /** The insets as the pane's `scroll-padding`, for a link to an id or a find in page. */
    scrollPadding: () => {
      const inset = sides(context.options().insets);
      return `${inset.top}px ${inset.right}px ${inset.bottom}px ${inset.left}px`;
    },
    resized: (frame: DiagramFrame) => context.options().onResize?.(frame),
    zoomIn: () => viewport.zoomBy(ZOOM_STEP),
    zoomOut: () => viewport.zoomBy(1 / ZOOM_STEP),
    zoomTo: (zoom: number) => viewport.zoomTo(zoom),
    toCanvas: (clientX: number, clientY: number) => viewport.toCanvas(clientX, clientY),
    visible: () => viewport.visible(),
    getViewport: () => viewport.get(),
    select: (keys: string[]) => select(keys),
    clear: (reason: DiagramSelectionReason, event?: Event) => select([], reason, event),
    selectAll: (event: Event) => select(nodeKeys(), 'select-all', event),
    dragSource,
    dropInView,
    minimapOf,
    minimapPress,
    roving,
    wheel,
    describe,
    dragNode,
    scheduleLayout,
    /** Whether a node is dragged onto another rather than moved about. */
    dropping: () => context.options().onNodeDrop !== undefined,
    focus: (key: string) => roving.focus(key),
    layout: (layout?: DiagramLayout) => runLayout(layout ?? context.options().layout, true),
  };
}

/* A press on the canvas itself, not on a node, an edge or a control. */
const onEmpty = (event: Event, el: HTMLElement | null | undefined) =>
  event.target === el ||
  (event.target as Element | null)?.getAttribute('data-slot') === 'diagram-content';

/**
 * A canvas of nodes joined by wires, for an editor of a graph or a chart of a tree:
 * ui-sdk's `createViewport`, `createMove`, `createConnect`, `createSelection`, `createLasso`,
 * `createRovingFocus` and `bindDrag` together, without React; diagram.tsx renders it. The app
 * keeps the positions and the edges, or hands `layout` the measured nodes to place them; the
 * canvas measures each node and its ports itself, so a card of any height has its wires on
 * its ports.
 *
 * ```
 * drag empty canvas     pan; a wheel or two fingers pan too, Ctrl or ⌘ with the wheel zooms
 *                       (wheel: 'zoom': the wheel zooms, Shift with it pans)
 * Shift + drag          select with a rectangle
 * Space + drag          pan from anywhere, over a node too
 * drag a node           move it, and the selection with it; it lands on the grid
 *                       (onNodeDrop: drop it on another node; Escape puts it back)
 * drag from a port      draw a wire; near a port that takes it, it snaps on
 * + − 0                 zoom in, out, back to 100%
 * Tab                   to the nodes, one stop: the one focused last, else the selected one
 * ↑ ↓ ← → Home End      the node the app's `move` names, else the nearest one that way
 * Alt + arrows          nudge the node (Shift: ten steps)
 * Enter on a node       select it alone; Shift + Enter adds it or takes it out
 * C on a node           draw a wire from its first source port: arrows choose, Enter connects
 * Delete, Backspace     onDelete with the node or the selection
 * Escape                put a drag or a wire back; else clear the selection
 * Ctrl or ⌘ + A         select every node
 * Ctrl or ⌘ + F         the browser's find brings the node it finds into view, as a link to its id does
 * ```
 *
 * Every step is said to a screen reader, in the app's words where it passes them. A controller
 * (`createDiagramController`) fits, centres, zooms, focuses and lays out from outside, as an
 * agent does.
 */
export const diagram = definePrimitive({
  name: 'diagram',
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
    move: 'action',
    wheel: 'value',
    onNodeDrop: 'callback',
    canDragNode: 'action',
    canDropNode: 'action',
    dragMessage: 'action',
    layout: 'action',
    nodeDescription: 'action',
    glide: 'boolean',
    onViewChange: 'callback',
    onResize: 'callback',
    insets: 'value',
    controller: 'value',
  },
  controlled: ['positions', 'selection'],
  state: initialState,
  live: [
    'viewport',
    'moving',
    'connecting',
    'lasso',
    'hovered',
    'dropping',
    'frame',
    'positions',
    'drag',
    'dragAt',
    'glide',
  ],
  sync: (options: DiagramOptions) => ({
    ...(options.positions === undefined ? {} : { positions: options.positions }),
    ...(options.selection === undefined ? {} : { selection: options.selection }),
  }),
  api: createApi,
  agent: { actions: ['select', 'fit', 'zoomTo'] },
  slots: (slot) => ({
    root: slot({}),
    // The frame: it clips the canvas and takes the gestures on its empty space.
    surface: slot({
      attrs: (state, { api }) => ({
        // A stop of its own while it has no nodes: with some, Tab goes to them.
        tabindex: Object.keys(state.sizes).length > 0 ? '-1' : '0',
        'aria-roledescription': 'canvas',
        'data-locked': api.locked() ? '' : undefined,
      }),
      live: live((state) => ({ 'data-drop': state.dropping?.over ? '' : undefined })),
      on: {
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
        const observer = new ResizeObserver(() => {
          const frame = { width: el.clientWidth, height: el.clientHeight };
          const { width, height } = store.get().frame;

          if (frame.width !== width || frame.height !== height) {
            store.set({ frame });
            api.resized(frame);
          }
        });
        observer.observe(el);
        // Not passive, or the page would scroll and zoom along.
        const wheel = (event: WheelEvent) => api.wheel(event);
        el.addEventListener('wheel', wheel, { passive: false });

        /*
         * The view as variables on the frame, for everything inside it: the background, a node's
         * look by zoom (`calc(2px / var(--diagram-zoom))`), an overlay. Set one by one, so a
         * `style` the app gives the frame stays.
         */
        const follow = () => {
          const { x, y, zoom } = store.get().viewport;
          el.style.setProperty('--diagram-x', `${x}px`);
          el.style.setProperty('--diagram-y', `${y}px`);
          el.style.setProperty('--diagram-zoom', String(zoom));
        };
        follow();
        const unfollow = store.subscribe((_live, _delivered, changed) => {
          if (changed.includes('viewport')) {
            follow();
          }
        });

        return () => {
          unfollow();
          el.removeEventListener('wheel', wheel);
          observer.disconnect();
          unbind();
        };
      },
    }),
    // The dots or lines behind the nodes, which pan and scale with them.
    background: slot({
      attrs: () => ({ 'aria-hidden': 'true' }),
    }),
    /*
     * What the browser scrolls to bring something into view, as find in page (Ctrl+F), a link
     * to an id and a focused node do: the viewport pans instead. Its scrollbars are hidden and
     * it takes no pointer, so the surface under it still does.
     */
    pane: slot({
      attrs: (_state, { api }) => ({
        style: css({
          position: 'absolute',
          inset: '0',
          overflow: 'scroll',
          // What the browser scrolls into view lands clear of the app's overlays.
          'scroll-padding': api.scrollPadding(),
          'scrollbar-width': 'none',
          'touch-action': 'none',
          'pointer-events': 'none',
        }),
      }),
      bind: (el, { api }) => api.viewport.bindFindable(el),
    }),
    // What pans and zooms: the nodes and the edges, placed in canvas units.
    content: slot({
      attrs: () => ({
        style: css({ position: 'absolute', left: '0', top: '0', 'pointer-events': 'auto' }),
      }),
      live: live((state, { api }) => ({ style: api.viewport.style(state) })),
    }),
    node: slot<DiagramNodePart>({
      props: { value: 'string', tree: 'boolean' },
      attrs: (state, part) => {
        const { api, key, props } = part;
        const at = state.positions[key] ?? { x: 0, y: 0 };

        return {
          // One tab stop for every node: the arrows go between them.
          tabindex: api.roving.tabIndex(state, part),
          role: props.tree ? 'treeitem' : undefined,
          'aria-roledescription': props.tree ? undefined : 'node',
          'aria-description': api.describe(key),
          'data-selected': state.selection.includes(key) ? '' : undefined,
          style: css({ position: 'absolute', left: `${at.x}px`, top: `${at.y}px` }),
        };
      },
      live: live((state, { api, key }) => {
        const at = state.positions[key] ?? { x: 0, y: 0 };
        const shift = api.move.dragging(state, key) ? null : shiftOf(state, key);

        return {
          'data-dragging':
            api.move.dragging(state, key) || state.drag?.key === key ? '' : undefined,
          'data-drop-over': state.drag?.over === key ? '' : undefined,
          'data-lassoed': api.lasso.touches(state, key) ? '' : undefined,
          style: [
            css({ position: 'absolute', left: `${at.x}px`, top: `${at.y}px` }),
            shift && (shift.x !== 0 || shift.y !== 0)
              ? css({ translate: `${shift.x}px ${shift.y}px` })
              : api.move.style(state, key),
          ]
            .filter(Boolean)
            .join(';'),
        };
      }),
      on: {
        pointerdown: (event, { el, api, key }) => {
          if (!el || event.button !== 0 || (event.target as Element).closest(STATIC)) {
            return;
          }

          api.press(key, event);

          if (api.locked()) {
            return;
          }

          if (api.dropping()) {
            api.dragNode(event, key, el);
          } else {
            api.move.pointerdown(event, key, el);
          }
        },
        keydown: (event, { el, api, key }) => {
          // A key the app's own handler on the node took (Enter opening a card) stays the app's.
          if (event.defaultPrevented) {
            return;
          }

          if (api.connect.active()) {
            api.connect.keydown(event);
            return;
          }

          // Keys meant for a field or a button inside the node stay theirs.
          if (event.target !== el || (!api.dropping() && api.move.keydown(event, key))) {
            return;
          }

          const modified = event.altKey || event.ctrlKey || event.metaKey;

          if (!modified && MOVE_KEYS.includes(event.key)) {
            api.roving.keydown(event, el);
            // Also where nothing lies that way, or the pane would scroll by itself.
            event.preventDefault();
          } else if (!api.locked() && (event.key === 'Delete' || event.key === 'Backspace')) {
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
          // Not while the view moves smoothly to where the app steers it: it'd jump.
          if (el && !api.steering()) {
            api.viewport.reveal(api.viewport.rectOf(el), { padding: api.revealPadding() });
          }
        },
      },
      bind: (el, part) => {
        const { api, key } = part;
        const unbind = api.roving.bind(el, part);
        api.measure(key);
        const observer = new ResizeObserver(() => api.measure(key));
        observer.observe(el);

        return () => {
          observer.disconnect();
          unbind();
          api.forget(key);
        };
      },
    }),
    port: slot<DiagramPortPart>({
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
    edge: slot<DiagramEdgePart>({
      props: { value: 'string', from: 'string', to: 'string', path: 'string', bend: 'value' },
      live: live((state, { api, props }) => ({ d: api.edgeOf(state, props)?.d ?? '' })),
      // An edge that comes or goes changes the graph a layout is given.
      bind: (_el, { api }) => {
        api.scheduleLayout();
        return () => api.scheduleLayout();
      },
    }),
    // A wider, unseen line over it that takes the pointer, for a label that shows on hover.
    'edge-hit': slot<DiagramEdgePart>({
      props: { value: 'string', from: 'string', to: 'string', path: 'string', bend: 'value' },
      live: live((state, { api, props }) => ({ d: api.edgeOf(state, props)?.d ?? '' })),
      on: {
        pointerenter: (_event, { api, props }) => api.hover(props.value),
        pointerleave: (_event, { api }) => api.hover(null),
      },
    }),
    // Whatever sits on an edge's middle: its words, a button.
    'edge-label': slot<DiagramEdgePart>({
      props: { value: 'string', from: 'string', to: 'string', path: 'string', bend: 'value' },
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
    'node-toolbar': slot<DiagramNodeToolbarPart>({
      props: { value: 'string', side: 'string', offset: 'number', visible: 'value' },
      present: (state, { api, props }) =>
        props.visible ??
        (state.selection.length === 1 &&
          state.selection[0] === props.value &&
          !api.move.dragging(state, props.value)),
      attrs: (_state, { props }) => ({
        'data-diagram-static': '',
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
    source: slot<DiagramSourcePart>({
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
    // What follows a pointer that drags a node onto another: the app's own picture of it.
    'drag-preview': slot<Record<string, never>, DiagramDragPreviewState>({
      props: {},
      present: (state) => state.drag !== null,
      state: (state) => ({ dragging: state.drag?.key ?? null }),
      attrs: () => ({
        'aria-hidden': 'true',
        style: css({
          position: 'fixed',
          left: '0',
          top: '0',
          'pointer-events': 'none',
        }),
      }),
      live: live((state) => ({
        style: css({ translate: `${state.dragAt.x}px ${state.dragAt.y}px` }),
      })),
    }),
    minimap: slot<Record<string, never>, DiagramMinimapState>({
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
    zoom: slot<DiagramZoomPart, { percent: number }>({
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
