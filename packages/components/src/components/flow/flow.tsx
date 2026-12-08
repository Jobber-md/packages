'use client';

import { usePart, usePrimitive } from '@ui-sdk/react/primitive';
import type { PartProps } from '@ui-sdk/react/primitive';
import { MaximizeIcon, MinusIcon, PlusIcon } from 'lucide-react';
import { createContext, use, useId } from 'react';
import type { ComponentProps, ReactNode } from 'react';

import { Toolbar, ToolbarButton } from '#/components/toolbar/toolbar.js';
import { mergeClass } from '#/utils/cn.js';

import { flow } from './flow.core.js';
import type {
  FlowEdgePart,
  FlowMinimapState,
  FlowOptions,
  FlowPathKind,
  FlowPortType,
  FlowSide,
  FlowZoomPart,
} from './flow.core.js';
import { flowStyles } from './flow.styles.js';

const styles = flowStyles();

/* The node a port is on. */
const NodeContext = createContext<string | null>(null);

/* The edge a label sits on. */
const EdgeContext = createContext<FlowEdgePart | null>(null);

export interface FlowProps extends FlowOptions, Omit<PartProps<'div'>, 'defaultValue'> {}

/**
 * The canvas's state and what's around it: give it the nodes' positions and take the new ones
 * in `onPositionsChange`, take wires in `onConnect`. A palette or an inspector beside the
 * canvas can sit inside it too (`className="contents"`), to reach its controller's parts.
 *
 * ```tsx
 * const flow = createFlowController();
 *
 * <Flow positions={positions} onPositionsChange={setPositions} onConnect={wire} controller={flow}>
 *   <FlowSurface className="h-96 rounded-lg border">
 *     <FlowContent>
 *       {edges.map((edge) => (
 *         <FlowEdge key={edge.value} {...edge}>
 *           <FlowEdgeLabel>{edge.label}</FlowEdgeLabel>
 *         </FlowEdge>
 *       ))}
 *       {nodes.map((node) => (
 *         <FlowNode key={node.id} value={node.id} className="w-48 rounded-lg border bg-surface p-3">
 *           <FlowPort value={`${node.id}:in`} side="left" />
 *           {node.title}
 *           <FlowPort value={`${node.id}:out`} side="right" />
 *         </FlowNode>
 *       ))}
 *     </FlowContent>
 *     <FlowControls />
 *   </FlowSurface>
 * </Flow>
 * ```
 *
 * The edges' ends are ports, by their keys; the canvas measures where each port is on its node,
 * so a node is any size and its ports anywhere on it. flow.core.ts lists the keys.
 */
export function Flow({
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
  controller,
  ...props
}: FlowProps) {
  const handle = usePrimitive(flow, {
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
    controller,
  });

  return usePart(handle, 'root', {}, props, 'div');
}

export interface FlowSurfaceProps extends PartProps<'div'> {
  /** Dots by default, a grid of lines, or nothing behind the nodes. */
  background?: 'dots' | 'lines' | 'none' | undefined;
}

/**
 * The canvas on the page: it fills its box, clips what it shows and takes the gestures on its
 * empty space. Name it (`aria-label`). Put `FlowContent` inside, and what floats over the
 * canvas beside it: `FlowControls`, a panel of the app's own.
 */
export function FlowSurface({
  background = 'dots',
  className,
  children,
  ...props
}: FlowSurfaceProps) {
  return usePart(
    flow,
    'surface',
    {},
    {
      ...props,
      className: mergeClass(styles.surface(), className),
      children: (
        <>
          <FlowBackground background={background} />
          {children}
          <FlowLasso />
        </>
      ),
    },
    'div',
  );
}

function FlowBackground({ background }: { background: 'dots' | 'lines' | 'none' }) {
  return usePart(flow, 'background', {}, { className: styles.background({ background }) }, 'div');
}

function FlowLasso() {
  return usePart(flow, 'lasso', {}, { className: styles.lasso() }, 'div');
}

/** What pans and zooms: the edges and the nodes, the edges first so the nodes cover them. */
export function FlowContent({ children, ...props }: PartProps<'div'>) {
  return usePart(
    flow,
    'content',
    {},
    {
      ...props,
      children: (
        <>
          {children}
          <FlowWire />
        </>
      ),
    },
    'div',
  );
}

function FlowWire() {
  return (
    <svg aria-hidden className={styles.edge()}>
      {usePart(flow, 'wire', {}, { className: styles.wire() }, 'path')}
    </svg>
  );
}

export interface FlowNodeProps extends Omit<PartProps<'div'>, 'value'> {
  /** Its key, unique: the key of its position, and what its ports name as their node. */
  value: string;
}

/**
 * A node, at its position: its look is the app's (`className`, its children), with its ports
 * inside. It carries `data-selected`, `data-lassoed` while a rectangle takes it and
 * `data-dragging` while it's carried. A press on a field inside, or on an element with
 * `data-flow-static`, neither selects nor moves it.
 */
export function FlowNode({ value, className, ...props }: FlowNodeProps) {
  return (
    <NodeContext value={value}>
      {usePart(
        flow,
        'node',
        { value },
        { ...props, className: mergeClass(styles.node(), className) },
        'div',
      )}
    </NodeContext>
  );
}

export interface FlowPortProps extends Omit<PartProps<'span'>, 'value'> {
  /** Its key, unique across the canvas: what an edge names as its end, like `"ask:yes"`. */
  value: string;
  /** The edge of its node it sits on, and the way a wire leaves it. `right` by default. */
  side?: FlowSide | undefined;
  /** Whether wires start or end here: a port on the left or the top takes them by default. */
  type?: FlowPortType | undefined;
}

/**
 * A port on a node: the middle of `side` by default; place it elsewhere with `className` or
 * `style`, or inside a row of the node with `position: relative`. A wire is drawn from a
 * source and lands on a target.
 */
export function FlowPort({ value, side = 'right', type, className, ...props }: FlowPortProps) {
  const node = use(NodeContext);

  if (node === null) {
    throw new Error('FlowPort goes inside a FlowNode.');
  }

  return usePart(
    flow,
    'port',
    {
      value,
      node,
      side,
      type: type ?? (side === 'left' || side === 'top' ? 'target' : 'source'),
    },
    { ...props, className: mergeClass(styles.port({ side }), className) },
    'span',
  );
}

export interface FlowNodeToolbarProps extends ComponentProps<typeof Toolbar> {
  /** Above its node by default, or below it. */
  side?: 'top' | 'bottom' | undefined;
  /** The gap to the node, in screen pixels; 8 by default. */
  offset?: number | undefined;
  /** Shown when the node is the only one selected and stays put, unless set. */
  visible?: boolean | undefined;
}

/**
 * The node's actions, in a toolbar that floats over it at the same size whatever the zoom.
 * Inside a `FlowNode`; a press on it neither selects nor moves the node.
 */
export function FlowNodeToolbar({
  side = 'top',
  offset = 8,
  visible,
  className,
  'aria-label': name = 'Node',
  ...props
}: FlowNodeToolbarProps) {
  const node = use(NodeContext);

  if (node === null) {
    throw new Error('FlowNodeToolbar goes inside a FlowNode.');
  }

  return usePart(
    flow,
    'node-toolbar',
    { value: node, side, offset, visible },
    {
      render: (
        <Toolbar
          aria-label={name}
          {...props}
          className={mergeClass(styles.nodeToolbar(), className)}
        />
      ),
    },
    'div',
  );
}

export interface FlowSourceProps extends Omit<PartProps<'button'>, 'value'> {
  /** What it adds, like a type of step: `onSourceDrop` gets it. */
  value: string;
}

/**
 * A palette item for the canvas: dragged onto it, or pressed to land in its middle; `onSourceDrop`
 * on `Flow` adds the node. Inside `Flow`, beside the surface; `data-dragging` while carried.
 */
export function FlowSource({ value, className, ...props }: FlowSourceProps) {
  return usePart(
    flow,
    'source',
    { value },
    { ...props, className: mergeClass(styles.source(), className) },
    'button',
  );
}

export interface FlowMinimapProps extends Omit<PartProps<'div', FlowMinimapState>, 'children'> {
  /** The corner of the canvas it floats in; the bottom right by default. */
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | undefined;
}

/**
 * The whole canvas, small, with the part on screen marked: a press there goes to it, a drag
 * carries the view. Inside `FlowSurface`; hidden from screen readers and on small screens.
 */
export function FlowMinimap({ position = 'bottom-right', className, ...props }: FlowMinimapProps) {
  return usePart(
    flow,
    'minimap',
    {},
    {
      ...props,
      className: mergeClass(styles.minimap({ position }), className),
      children: ({ nodes, view, box }: FlowMinimapState) =>
        box ? (
          <svg
            className={styles.minimapCanvas()}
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
                rx={8}
                data-selected={node.selected ? '' : undefined}
                className={styles.minimapNode()}
              />
            ))}
            {view ? <rect {...view} className={styles.minimapView()} /> : null}
          </svg>
        ) : null,
    },
    'div',
  );
}

export interface FlowEdgeProps extends Omit<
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
  path?: FlowPathKind | undefined;
  tone?: 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info' | undefined;
  variant?: 'solid' | 'dashed' | undefined;
  weight?: 'regular' | 'strong' | undefined;
  /** An arrow at its end; on by default. */
  arrow?: boolean | undefined;
  /** A label on its middle, `FlowEdgeLabel`. */
  children?: ReactNode;
}

/**
 * A wire between two ports, drawn from where the ports are, its nodes' drag included. Its
 * label goes inside (`FlowEdgeLabel`), and shows `data-hovered` while the pointer is on the
 * line or on it, for a control that shows on hover.
 */
export function FlowEdge({
  value,
  from,
  to,
  path = 'smoothstep',
  tone,
  variant,
  weight,
  arrow = true,
  className,
  children,
  ...props
}: FlowEdgeProps) {
  const marker = useId();
  const edge = { value, from, to, path };

  return (
    <EdgeContext value={edge}>
      <svg aria-hidden className={styles.edge({ tone })}>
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
        {usePart(flow, 'edge-hit', edge, { className: styles.edgeHit() }, 'path')}
        {usePart(
          flow,
          'edge',
          edge,
          {
            ...props,
            markerEnd: arrow ? `url(#${marker})` : undefined,
            className: mergeClass(styles.edgePath({ variant, weight }), className),
          },
          'path',
        )}
      </svg>
      {children}
    </EdgeContext>
  );
}

/** What sits on an edge's middle, over the nodes: its words, a button. */
export function FlowEdgeLabel({ className, ...props }: PartProps<'div'>) {
  const edge = use(EdgeContext);

  if (edge === null) {
    throw new Error('FlowEdgeLabel goes inside a FlowEdge.');
  }

  return usePart(
    flow,
    'edge-label',
    edge,
    { ...props, className: mergeClass(styles.edgeLabel(), className) },
    'div',
  );
}

export interface FlowControlsProps extends ComponentProps<typeof Toolbar> {
  /** The corner of the canvas it floats in; the bottom left by default. */
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | undefined;
}

/**
 * The zoom out, the zoom (to 100% when pressed), the zoom in and the fit, in a toolbar over
 * the canvas; children replace them, to add the app's own buttons:
 *
 * ```tsx
 * <FlowControls>
 *   <FlowZoomOut />
 *   <FlowZoomReset />
 *   <FlowZoomIn />
 *   <FlowFit />
 *   <ToolbarButton onClick={undo}>Undo</ToolbarButton>
 * </FlowControls>
 * ```
 */
export function FlowControls({
  position,
  className,
  children,
  'aria-label': name = 'Canvas',
  ...props
}: FlowControlsProps) {
  return (
    <Toolbar
      aria-label={name}
      className={mergeClass(styles.controls({ position }), className)}
      {...props}
    >
      {children ?? (
        <>
          <FlowZoomOut />
          <FlowZoomReset />
          <FlowZoomIn />
          <FlowFit />
        </>
      )}
    </Toolbar>
  );
}

type FlowZoomPartProps = Omit<PartProps<'button', { percent: number }>, 'value'>;

function useZoomPart(
  value: FlowZoomPart['value'],
  name: string,
  { children, ...props }: FlowZoomPartProps,
  icon: ReactNode | ((state: { percent: number }) => ReactNode),
) {
  return usePart(
    flow,
    'zoom',
    { value },
    {
      'aria-label': name,
      ...props,
      render: <ToolbarButton />,
      children: children ?? icon,
    },
    'button',
  );
}

/** Zooms in around the middle of the canvas; named "Zoom in" unless named. */
export function FlowZoomIn({ 'aria-label': name = 'Zoom in', ...props }: FlowZoomPartProps) {
  return useZoomPart('in', name, props, <PlusIcon aria-hidden />);
}

/** Zooms out around the middle of the canvas; named "Zoom out" unless named. */
export function FlowZoomOut({ 'aria-label': name = 'Zoom out', ...props }: FlowZoomPartProps) {
  return useZoomPart('out', name, props, <MinusIcon aria-hidden />);
}

/** Shows the zoom, and goes back to 100% when pressed; named "Actual size" unless named. */
export function FlowZoomReset({
  'aria-label': name = 'Actual size',
  className,
  ...props
}: FlowZoomPartProps) {
  return useZoomPart(
    'reset',
    name,
    { ...props, className: mergeClass(styles.zoomReset(), className) },
    // The zoom changes often: only this part renders again.
    ({ percent }: { percent: number }) => `${percent}%`,
  );
}

/** Shows every node, whole; named "Fit view" unless named. */
export function FlowFit({ 'aria-label': name = 'Fit view', ...props }: FlowZoomPartProps) {
  return useZoomPart('fit', name, props, <MaximizeIcon aria-hidden />);
}
