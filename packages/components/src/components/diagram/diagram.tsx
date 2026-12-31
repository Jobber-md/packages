'use client';

import { usePart, usePrimitive } from '@ui-sdk/react/primitive';
import type { PartProps } from '@ui-sdk/react/primitive';
import { createContext, use, useEffect, useId } from 'react';
import type { ComponentProps, ReactNode } from 'react';

import { Toolbar, ToolbarButton } from '#/components/toolbar/toolbar.js';
import { withLook } from '#/sdk/look.js';
import { withSlot } from '#/sdk/with-slot.js';
import type { Look } from '#/variants/variant-of.js';

import type { DiagramPosition } from './diagram-variants.js';
import { diagram } from './diagram.primitive.js';
import type {
  DiagramBend,
  DiagramDragPreviewState,
  DiagramEdgePart,
  DiagramMinimapState,
  DiagramOptions,
  DiagramPathKind,
  DiagramPortType,
  DiagramSide,
  DiagramZoomPart,
} from './diagram.primitive.js';

/* The node a port is on. */
const NodeContext = createContext<string | null>(null);

/* The edge a label sits on. */
const EdgeContext = createContext<DiagramEdgePart | null>(null);

/* Whether the nodes are the items of a tree: `role="tree"` on the content. */
const TreeContext = createContext(false);

/* What the parts call on the diagram: one object for its life, so the context never changes. */
const ApiContext = createContext<{ scheduleLayout: () => void } | null>(null);

/** Its `layout` is what places the nodes, so the look has the other axes. */
export interface DiagramProps
  extends DiagramOptions, Omit<PartProps<'div'>, 'defaultValue'>, Omit<Look<'diagram'>, 'layout'> {}

/**
 * The canvas's state and what's around it: give it the nodes' positions and take the new ones
 * in `onPositionsChange`, take wires in `onConnect`. A palette or an inspector beside the
 * canvas can sit inside it too (`className="contents"`), to reach its controller's parts.
 *
 * ```tsx
 * const diagram = createDiagramController();
 *
 * <Diagram positions={positions} onPositionsChange={setPositions} onConnect={wire} controller={diagram}>
 *   <DiagramSurface className="h-96 rounded-lg border">
 *     <DiagramContent>
 *       {edges.map((edge) => (
 *         <DiagramEdge key={edge.value} {...edge}>
 *           <DiagramEdgeLabel>{edge.label}</DiagramEdgeLabel>
 *         </DiagramEdge>
 *       ))}
 *       {nodes.map((node) => (
 *         <DiagramNode key={node.id} value={node.id} className="w-48 rounded-lg border bg-surface p-3">
 *           <DiagramPort value={`${node.id}:in`} side="left" />
 *           {node.title}
 *           <DiagramPort value={`${node.id}:out`} side="right" />
 *         </DiagramNode>
 *       ))}
 *     </DiagramContent>
 *     <DiagramControls />
 *   </DiagramSurface>
 * </Diagram>
 * ```
 *
 * The edges' ends are ports, by their keys; the canvas measures where each port is on its node,
 * so a node is any size and its ports anywhere on it. diagram.primitive.ts lists the keys.
 *
 * A chart of a tree places its nodes with `layout`, from their measured sizes, and takes a
 * node dropped on another as a new parent:
 *
 * ```tsx
 * <Diagram layout={placeTree} wheel="zoom" move={nextInTree} onNodeDrop={moveUnder} controller={chart}>
 *   <DiagramSurface aria-label="Teams" className="h-96">
 *     <DiagramContent role="tree" aria-label="Teams">
 *       {links.map((link) => (
 *         <DiagramEdge key={link.child} value={link.child} from={`${link.parent}:out`} to={`${link.child}:in`} arrow={false} />
 *       ))}
 *       {teams.map((team) => (
 *         <DiagramNode key={team.id} value={team.id} aria-level={team.depth + 1} className="w-56 data-drop-over:ring-2">
 *           <DiagramPort value={`${team.id}:in`} side="top" className="invisible" />
 *           {team.name}
 *           <DiagramPort value={`${team.id}:out`} side="bottom" className="invisible" />
 *         </DiagramNode>
 *       ))}
 *     </DiagramContent>
 *     <DiagramDragPreview>{({ dragging }) => <Card>{nameOf(dragging)}</Card>}</DiagramDragPreview>
 *     <DiagramMinimap />
 *   </DiagramSurface>
 * </Diagram>
 * ```
 *
 * An app that lays the tree out itself passes `positions` with `glide`, so they move as a
 * layout's do. The view is the app's to steer too: `controller.show` sets the pan and the zoom,
 * `fit`, `center` and a focused node keep clear of the `insets` its overlays cover, `animate`
 * moves smoothly, `onViewChange` hears every change and `onResize` the frame's size. The frame
 * holds the view as `--diagram-x`, `--diagram-y` and `--diagram-zoom`, for a node's look by
 * zoom, and a key the app's `onKeyDown` on a node prevents stays the app's:
 *
 * ```tsx
 * <Diagram positions={places} glide insets={{ top: 56 }} onViewChange={(view) => setTiles(view.zoom < 0.5)} onResize={() => chart.fit()} controller={chart}>
 * ```
 */
export function Diagram({
  positions,
  defaultPositions,
  onPositionsChange,
  selection,
  defaultSelection,
  onSelectionChange,
  canConnect,
  onConnect,
  onConnectEnd,
  onDelete,
  onSourceDrop,
  locked,
  grid,
  minZoom,
  maxZoom,
  label,
  portLabel,
  zoomMessage,
  moveMessage,
  connectMessage,
  lassoMessage,
  move,
  wheel,
  onNodeDrop,
  canDragNode,
  canDropNode,
  dragMessage,
  layout,
  nodeDescription,
  glide,
  onViewChange,
  onResize,
  insets,
  controller,
  ...props
}: DiagramProps) {
  const handle = usePrimitive(diagram, {
    positions,
    defaultPositions,
    onPositionsChange,
    selection,
    defaultSelection,
    onSelectionChange,
    canConnect,
    onConnect,
    onConnectEnd,
    onDelete,
    onSourceDrop,
    locked,
    grid,
    minZoom,
    maxZoom,
    label,
    portLabel,
    zoomMessage,
    moveMessage,
    connectMessage,
    lassoMessage,
    move,
    wheel,
    onNodeDrop,
    canDragNode,
    canDropNode,
    dragMessage,
    layout,
    nodeDescription,
    glide,
    onViewChange,
    onResize,
    insets,
    controller,
  });

  return (
    <ApiContext value={handle.api}>
      {usePart(handle, 'root', {}, withLook('diagram', props), 'div')}
    </ApiContext>
  );
}

export interface DiagramSurfaceProps extends PartProps<'div'> {
  /** What is behind the nodes, by the app's names. */
  background?: Look<'diagram-background'>['variant'];
}

/**
 * The canvas on the page: it fills its box, clips what it shows and takes the gestures on its
 * empty space. Name it (`aria-label`). Put `DiagramContent` inside, and what floats over the
 * canvas beside it: `DiagramControls`, a panel of the app's own. Its look is the app's CSS.
 */
export function DiagramSurface({ background, children, ...props }: DiagramSurfaceProps) {
  return usePart(
    diagram,
    'surface',
    {},
    {
      ...props,
      children: (
        <>
          <DiagramBackground background={background} />
          {children}
          <DiagramLasso />
        </>
      ),
    },
    'div',
  );
}

function DiagramBackground({ background }: Pick<DiagramSurfaceProps, 'background'>) {
  // Its look, read by the app's CSS; apart, as PartProps names no data-* of its own.
  const look = { 'data-variant': background };

  return usePart(diagram, 'background', {}, { 'aria-hidden': true, ...look }, 'div');
}

function DiagramLasso() {
  return usePart(diagram, 'lasso', {}, {}, 'div');
}

/**
 * What pans and zooms: the edges and the nodes, the edges first so the nodes cover them. With
 * `role="tree"` (and its name, `aria-label`) the nodes are its `treeitem`s, for a chart of a
 * tree: give each node its `aria-level`, and `aria-expanded` where its branch opens and closes.
 * It sits in a pane the browser scrolls when it brings a node into view, as find in page
 * (Ctrl+F) and a link to a node's id do, and the canvas pans there instead.
 */
export function DiagramContent({
  children,
  ...props
}: Omit<PartProps<'div'>, 'children'> & { children?: ReactNode }) {
  const content = usePart(
    diagram,
    'content',
    {},
    {
      ...props,
      children: (
        <TreeContext value={props.role === 'tree'}>
          {children}
          <DiagramWire />
        </TreeContext>
      ),
    },
    'div',
  );

  return usePart(diagram, 'pane', {}, { children: content }, 'div');
}

function DiagramWire() {
  return (
    <svg data-slot="diagram-edge-drawing" aria-hidden>
      {usePart(diagram, 'wire', {}, {}, 'path')}
    </svg>
  );
}

export interface DiagramNodeProps extends Omit<PartProps<'div'>, 'value'> {
  /** Its key, unique: the key of its position, and what its ports name as their node. */
  value: string;
}

/**
 * A node, at its position: its look is the app's (`className`, its children), with its ports
 * inside. It carries `data-selected`, `data-lassoed` while a rectangle takes it,
 * `data-dragging` while it's carried and `data-drop-over` while a node dragged onto it would
 * land there (`onNodeDrop`). A press on a field inside, or on an element with
 * `data-diagram-static`, neither selects nor moves it. The nodes are one tab stop, and the
 * arrows go between them; inside `role="tree"` content each is a `treeitem`.
 */
export function DiagramNode({ value, ...props }: DiagramNodeProps) {
  const tree = use(TreeContext);

  return (
    <NodeContext value={value}>
      {usePart(diagram, 'node', { value, tree }, props, 'div')}
    </NodeContext>
  );
}

export interface DiagramPortProps extends Omit<PartProps<'span'>, 'value'> {
  /** Its key, unique across the canvas: what an edge names as its end, like `"ask:yes"`. */
  value: string;
  /** The edge of its node it sits on, and the way a wire leaves it. `right` by default. */
  side?: DiagramSide | undefined;
  /** Whether wires start or end here: a port on the left or the top takes them by default. */
  type?: DiagramPortType | undefined;
}

/**
 * A port on a node: the middle of `side` by default; place it elsewhere with `className` or
 * `style`, or inside a row of the node with `position: relative`. A wire is drawn from a
 * source and lands on a target.
 */
export function DiagramPort({ value, side = 'right', type, ...props }: DiagramPortProps) {
  const node = use(NodeContext);

  if (node === null) {
    throw new Error('DiagramPort goes inside a DiagramNode.');
  }

  return usePart(
    diagram,
    'port',
    {
      value,
      node,
      side,
      type: type ?? (side === 'left' || side === 'top' ? 'target' : 'source'),
    },
    props,
    'span',
  );
}

export interface DiagramNodeToolbarProps extends ComponentProps<typeof Toolbar> {
  /** Above its node by default, or below it. */
  side?: 'top' | 'bottom' | undefined;
  /** The gap to the node, in screen pixels; 8 by default. */
  offset?: number | undefined;
  /** Shown when the node is the only one selected and stays put, unless set. */
  visible?: boolean | undefined;
}

/**
 * The node's actions, in a toolbar that floats over it at the same size whatever the zoom.
 * Inside a `DiagramNode`; a press on it neither selects nor moves the node.
 */
export function DiagramNodeToolbar({
  side = 'top',
  offset = 8,
  visible,
  render,
  'aria-label': name = 'Node',
  ...props
}: DiagramNodeToolbarProps) {
  const node = use(NodeContext);

  if (node === null) {
    throw new Error('DiagramNodeToolbar goes inside a DiagramNode.');
  }

  return usePart(
    diagram,
    'node-toolbar',
    { value: node, side, offset, visible },
    {
      // A slot of its own, not the toolbar's, as it floats over the node.
      render: (
        <Toolbar
          aria-label={name}
          {...props}
          render={withSlot('diagram-node-toolbar', 'div', render)}
        />
      ),
    },
    'div',
  );
}

export interface DiagramSourceProps extends Omit<PartProps<'button'>, 'value'> {
  /** What it adds, like a type of step: `onSourceDrop` gets it. */
  value: string;
}

/**
 * A palette item for the canvas: dragged onto it, or pressed to land in its middle; `onSourceDrop`
 * on `Diagram` adds the node. Inside `Diagram`, beside the surface; `data-dragging` while carried.
 */
export function DiagramSource({ value, ...props }: DiagramSourceProps) {
  return usePart(diagram, 'source', { value }, props, 'button');
}

export interface DiagramMinimapProps extends Omit<
  PartProps<'div', DiagramMinimapState>,
  'children'
> {
  /** The corner of the canvas it floats in; the bottom right by default. */
  position?: DiagramPosition | undefined;
}

/**
 * The whole canvas, small, with the part on screen marked: a press there goes to it, a drag
 * carries the view. Inside `DiagramSurface`; hidden from screen readers and on small screens.
 */
export function DiagramMinimap({ position = 'bottom-right', ...props }: DiagramMinimapProps) {
  // Its corner, read by the app's CSS; apart, as PartProps names no data-* of its own.
  const look = { 'data-position': position };

  return usePart(
    diagram,
    'minimap',
    {},
    {
      ...props,
      ...look,
      children: ({ nodes, view, box }: DiagramMinimapState) =>
        box ? (
          <svg
            data-slot="diagram-minimap-canvas"
            viewBox={`${box.x} ${box.y} ${box.width} ${box.height}`}
            preserveAspectRatio="xMidYMid meet"
          >
            {nodes.map((node) => (
              <rect
                key={node.key}
                x={node.x}
                y={node.y}
                width={node.width}
                height={node.height}
                data-slot="diagram-minimap-node"
                data-selected={node.selected ? '' : undefined}
              />
            ))}
            {view ? <rect {...view} data-slot="diagram-minimap-view" /> : null}
          </svg>
        ) : null,
    },
    'div',
  );
}

export interface DiagramDragPreviewProps extends PartProps<'div', DiagramDragPreviewState> {}

/**
 * What follows the pointer while a node is dragged onto another (`onNodeDrop`): the app's own
 * picture of the node, its children a function of `{ dragging }`, the node's key. It floats
 * over the page, a little up and to the left of the pointer, and takes no pointer itself.
 *
 * ```tsx
 * <DiagramDragPreview>{({ dragging }) => <Card size="sm">{names[dragging ?? '']}</Card>}</DiagramDragPreview>
 * ```
 */
export function DiagramDragPreview(props: DiagramDragPreviewProps) {
  return usePart(diagram, 'drag-preview', {}, props, 'div');
}

export interface DiagramEdgeProps extends Omit<
  PartProps<'path'>,
  'value' | 'from' | 'to' | 'path' | 'children'
> {
  /** Its key, unique. */
  value: string;
  /** The port it starts from, by its key. */
  from: string;
  /** The port it ends on, by its key. */
  to: string;
  /** Straight lines with rounded corners by default, or a curve. */
  path?: DiagramPathKind | undefined;
  /**
   * Where a stepped wire turns, out of its ports: `{ source: 28 }` turns 28 units below a
   * port at the bottom, `{ target: 12 }` runs 12 units beside a port on the left, so wires into
   * a column of nodes share one line beside it. Halfway, or 20 units out, by default.
   */
  bend?: DiagramBend | undefined;
  /** Its colour: a subtle grey (`neutral`) without one. */
  tone?: Look<'diagram-edge-drawing'>['tone'];
  /** Whole without one, or dashed. */
  variant?: Look<'diagram-edge'>['variant'];
  /** 1.5px without one, or 2.5px (`strong`), whatever the zoom. */
  size?: Look<'diagram-edge'>['size'];
  /** An arrow at its end; on by default. */
  arrow?: boolean | undefined;
  /** A label on its middle, `DiagramEdgeLabel`. */
  children?: ReactNode;
}

/**
 * A wire between two ports, drawn from where the ports are, its nodes' drag included. Its
 * label goes inside (`DiagramEdgeLabel`), and shows `data-hovered` while the pointer is on the
 * line or on it, for a control that shows on hover.
 */
export function DiagramEdge({
  value,
  from,
  to,
  path = 'smoothstep',
  bend,
  tone,
  variant,
  size,
  arrow = true,
  children,
  ...props
}: DiagramEdgeProps) {
  const marker = useId();
  const edge = { value, from, to, path, bend };
  // The line's look, read by the app's CSS; apart, as PartProps names no data-* of its own.
  const look = { 'data-variant': variant, 'data-size': size };
  const api = use(ApiContext);

  // Ends that change change the graph a layout is given; an edge without both has none.
  useEffect(() => {
    if (from && to) {
      api?.scheduleLayout();
    }
  }, [api, from, to]);

  return (
    <EdgeContext value={edge}>
      <svg data-slot="diagram-edge-drawing" data-tone={tone} aria-hidden>
        {arrow ? (
          <defs>
            <marker
              id={marker}
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              markerUnits="userSpaceOnUse"
              orient="auto-start-reverse"
            >
              <path d="M0,1 L9,5 L0,9 z" fill="currentColor" />
            </marker>
          </defs>
        ) : null}
        {usePart(diagram, 'edge-hit', edge, {}, 'path')}
        {usePart(
          diagram,
          'edge',
          edge,
          {
            ...props,
            ...look,
            markerEnd: arrow ? `url(#${marker})` : undefined,
          },
          'path',
        )}
      </svg>
      {children}
    </EdgeContext>
  );
}

/** What sits on an edge's middle, over the nodes: its words, a button. */
export function DiagramEdgeLabel(props: PartProps<'div'>) {
  const edge = use(EdgeContext);

  if (edge === null) {
    throw new Error('DiagramEdgeLabel goes inside a DiagramEdge.');
  }

  return usePart(diagram, 'edge-label', edge, props, 'div');
}

export interface DiagramControlsProps extends ComponentProps<typeof Toolbar> {
  /** The corner of the canvas it floats in; the bottom left by default. */
  position?: DiagramPosition | undefined;
}

/**
 * The zoom out, the zoom (to 100% when pressed), the zoom in and the fit, in a toolbar over
 * the canvas; children replace them, to add the app's own buttons:
 *
 * ```tsx
 * <DiagramControls>
 *   <DiagramZoomOut />
 *   <DiagramZoomReset />
 *   <DiagramZoomIn />
 *   <DiagramFit />
 *   <ToolbarButton onClick={undo}>Undo</ToolbarButton>
 * </DiagramControls>
 * ```
 */
export function DiagramControls({
  position = 'bottom-left',
  render,
  children,
  'aria-label': name = 'Canvas',
  ...props
}: DiagramControlsProps) {
  return (
    <Toolbar
      aria-label={name}
      data-position={position}
      // A slot of its own, not the toolbar's, as it floats in its corner.
      render={withSlot('diagram-controls', 'div', render)}
      {...props}
    >
      {children ?? (
        <>
          <DiagramZoomOut />
          <DiagramZoomReset />
          <DiagramZoomIn />
          <DiagramFit />
        </>
      )}
    </Toolbar>
  );
}

type DiagramZoomPartProps = Omit<PartProps<'button', { percent: number }>, 'value'>;

function useZoomPart(
  value: DiagramZoomPart['value'],
  name: string,
  { children, ...props }: DiagramZoomPartProps,
  icon: ReactNode | ((state: { percent: number }) => ReactNode),
) {
  // Which of them it is, for the app's CSS: the zoom as a number (`reset`) is no icon. Apart, as
  // PartProps names no data-* of its own.
  const which = { 'data-zoom': value };

  return usePart(
    diagram,
    'zoom',
    { value },
    {
      'aria-label': name,
      ...which,
      ...props,
      render: <ToolbarButton />,
      children: children ?? icon,
    },
    'button',
  );
}

/* The app's CSS draws it, by the button's `data-zoom`. */
function ZoomIcon() {
  return <span data-slot="diagram-zoom-icon" aria-hidden />;
}

/** Zooms in around the middle of the canvas; named "Zoom in" unless named. */
export function DiagramZoomIn({ 'aria-label': name = 'Zoom in', ...props }: DiagramZoomPartProps) {
  return useZoomPart('in', name, props, <ZoomIcon />);
}

/** Zooms out around the middle of the canvas; named "Zoom out" unless named. */
export function DiagramZoomOut({
  'aria-label': name = 'Zoom out',
  ...props
}: DiagramZoomPartProps) {
  return useZoomPart('out', name, props, <ZoomIcon />);
}

/** Shows the zoom, and goes back to 100% when pressed; named "Actual size" unless named. */
export function DiagramZoomReset({
  'aria-label': name = 'Actual size',
  ...props
}: DiagramZoomPartProps) {
  return useZoomPart(
    'reset',
    name,
    props,
    // The zoom changes often: only this part renders again.
    ({ percent }: { percent: number }) => `${percent}%`,
  );
}

/** Shows every node, whole; named "Fit view" unless named. */
export function DiagramFit({ 'aria-label': name = 'Fit view', ...props }: DiagramZoomPartProps) {
  return useZoomPart('fit', name, props, <ZoomIcon />);
}
