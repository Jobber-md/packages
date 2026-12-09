'use client';

import { CopyIcon, Trash2Icon } from 'lucide-react';
import { useState } from 'react';

import {
  Diagram,
  DiagramContent,
  DiagramControls,
  DiagramEdge,
  DiagramEdgeLabel,
  DiagramFit,
  DiagramMinimap,
  DiagramNode,
  DiagramNodeToolbar,
  DiagramPort,
  DiagramSource,
  DiagramSurface,
  DiagramZoomIn,
  DiagramZoomOut,
  DiagramZoomReset,
  createDiagramController,
} from '@jobber-space/components/diagram';
import type {
  DiagramConnectEnd,
  DiagramLayout,
  DiagramPoint,
  DiagramPositions,
} from '@jobber-space/components/diagram';
import { ToolbarButton } from '@jobber-space/components/toolbar';

interface Step {
  title: string;
  kind: string;
  /** Its ways on, each a source port; none for the last step. */
  outputs: string[];
}

const initialSteps: Record<string, Step> = {
  order: { title: 'Order placed', kind: 'Trigger', outputs: ['next'] },
  stock: { title: 'Check the stock', kind: 'Condition', outputs: ['in stock', 'out of stock'] },
  pack: { title: 'Pack the parcel', kind: 'Task', outputs: ['next'] },
  notify: { title: 'Tell the buyer', kind: 'Email', outputs: ['next'] },
  ship: { title: 'Hand to the courier', kind: 'Task', outputs: [] },
};

const initialPositions: DiagramPositions = {
  order: { x: 0, y: 120 },
  stock: { x: 260, y: 100 },
  pack: { x: 560, y: 20 },
  notify: { x: 560, y: 220 },
  ship: { x: 840, y: 60 },
};

interface Edge {
  value: string;
  from: string;
  to: string;
}

const initialEdges: Edge[] = [
  { value: 'order-stock', from: 'order:0', to: 'stock:in' },
  { value: 'stock-pack', from: 'stock:0', to: 'pack:in' },
  { value: 'stock-notify', from: 'stock:1', to: 'notify:in' },
  { value: 'pack-ship', from: 'pack:0', to: 'ship:in' },
];

/* What the palette adds, by kind. */
const blocks: Record<string, Step> = {
  task: { title: 'New task', kind: 'Task', outputs: ['next'] },
  email: { title: 'New email', kind: 'Email', outputs: ['next'] },
  condition: { title: 'New condition', kind: 'Condition', outputs: ['yes', 'no'] },
};

const snap = (point: DiagramPoint) => ({
  x: Math.round(point.x / 10) * 10,
  y: Math.round(point.y / 10) * 10,
});

/*
 * A small layered layout for the page, left to right: a step's column is the longest way to it
 * from the first steps, wires that go back ignored, and the steps of a column one under the
 * other. Not a Sugiyama layout: it shows what `layout` is given and what it gives back.
 */
const arrange: DiagramLayout = (nodes, edges) => {
  const order = nodes.map((node) => node.key);
  const column = new Map(order.map((key) => [key, 0]));

  // Each pass pushes a step one column past the steps before it; a wire back never does.
  for (let pass = 0; pass < order.length; pass += 1) {
    for (const edge of edges) {
      const from = order.indexOf(edge.from);
      const to = order.indexOf(edge.to);

      if (from < to) {
        column.set(edge.to, Math.max(column.get(edge.to) ?? 0, (column.get(edge.from) ?? 0) + 1));
      }
    }
  }

  const positions: DiagramPositions = {};
  const filled = new Map<number, number>();

  for (const node of nodes) {
    const at = column.get(node.key) ?? 0;
    const top = filled.get(at) ?? 0;

    positions[node.key] = { x: at * (node.width + 96), y: top };
    filled.set(at, top + node.height + 32);
  }

  return positions;
};

const diagram = createDiagramController();
let added = 0;

/** An order's way through a warehouse: move the steps, draw wires, add and delete steps. */
export function DiagramEditorDemo({
  locked,
  path,
  background,
  wheel,
}: {
  locked: boolean;
  path: 'smoothstep' | 'bezier';
  background: 'dots' | 'lines' | 'none';
  wheel: 'pan' | 'zoom';
}) {
  const [steps, setSteps] = useState(initialSteps);
  const [positions, setPositions] = useState(initialPositions);
  const [edges, setEdges] = useState(initialEdges);
  const [selection, setSelection] = useState<string[]>([]);
  const [released, setReleased] = useState<DiagramConnectEnd | null>(null);

  const remove = (keys: string[]) => {
    setSteps((current) =>
      Object.fromEntries(Object.entries(current).filter(([key]) => !keys.includes(key))),
    );
    setEdges((current) =>
      current.filter(
        (edge) =>
          !keys.some((key) => edge.from.startsWith(`${key}:`) || edge.to.startsWith(`${key}:`)),
      ),
    );
    setSelection([]);
  };

  const add = (step: Step, point: DiagramPoint) => {
    added += 1;
    const key = `step${added}`;

    setSteps((current) => ({ ...current, [key]: step }));
    setPositions((current) => ({ ...current, [key]: snap(point) }));
    setSelection([key]);
  };

  const labelOf = (port: string) => {
    const [step = '', output = ''] = port.split(':');
    return steps[step]?.outputs[Number(output)] ?? '';
  };

  return (
    <div className="flex w-full flex-col gap-2">
      <Diagram
        className="flex gap-3"
        positions={positions}
        onPositionsChange={setPositions}
        selection={selection}
        onSelectionChange={setSelection}
        locked={locked}
        wheel={wheel}
        grid={10}
        controller={diagram}
        label={(key) => steps[key]?.title}
        onConnect={({ from, to }) =>
          setEdges((current) => [
            // One wire per output: a new one takes the place of the old.
            ...current.filter((edge) => edge.from !== from),
            { value: `${from}->${to}`, from, to },
          ])
        }
        onConnectEnd={setReleased}
        onDelete={remove}
        onSourceDrop={({ value, point }) => {
          const block = blocks[value];

          if (block) {
            // Under the pointer: the card's top left a little up and to the left of it.
            add({ ...block }, { x: point.x - 20, y: point.y - 20 });
          }
        }}
      >
        <fieldset className="flex w-36 shrink-0 flex-col gap-1.5">
          <legend className="sr-only">Add a step</legend>
          {Object.entries(blocks).map(([value, block]) => (
            <DiagramSource
              key={value}
              value={value}
              className="rounded-md border border-neutral bg-surface px-3 py-2 text-left text-sm text-neutral shadow-raised"
            >
              {block.kind}
            </DiagramSource>
          ))}
          <p className="text-xs text-neutral-muted">
            Drag onto the canvas, or press to add in its middle.
          </p>
        </fieldset>
        <DiagramSurface
          aria-label="Order pipeline"
          background={background}
          className="h-[420px] min-w-0 flex-1 rounded-lg border border-neutral bg-surface-muted"
        >
          <DiagramContent>
            {edges.map((edge) => (
              <DiagramEdge
                key={edge.value}
                value={edge.value}
                from={edge.from}
                to={edge.to}
                path={path}
                tone={edge.from === 'stock:1' ? 'warning' : 'neutral'}
                variant={edge.from === 'stock:1' ? 'dashed' : 'solid'}
              >
                {labelOf(edge.from) && labelOf(edge.from) !== 'next' ? (
                  <DiagramEdgeLabel className="rounded-md bg-surface px-1.5 py-0.5 text-xs text-neutral-muted">
                    {labelOf(edge.from)}
                  </DiagramEdgeLabel>
                ) : null}
              </DiagramEdge>
            ))}
            {Object.entries(steps).map(([key, step]) => (
              <DiagramNode
                key={key}
                value={key}
                className="data-selected:ring-primary-subtle w-52 border border-neutral bg-surface p-3 shadow-raised data-lassoed:border-primary data-selected:border-primary data-selected:ring-3"
              >
                {locked ? null : (
                  <DiagramNodeToolbar>
                    <ToolbarButton
                      aria-label="Duplicate"
                      onClick={() =>
                        add(
                          { ...step, title: `${step.title} (copy)` },
                          {
                            x: (positions[key]?.x ?? 0) + 40,
                            y: (positions[key]?.y ?? 0) + 40,
                          },
                        )
                      }
                    >
                      <CopyIcon aria-hidden />
                    </ToolbarButton>
                    <ToolbarButton aria-label="Delete" onClick={() => remove([key])}>
                      <Trash2Icon aria-hidden />
                    </ToolbarButton>
                  </DiagramNodeToolbar>
                )}
                {key === 'order' ? null : <DiagramPort value={`${key}:in`} side="left" />}
                <div className="text-sm font-medium text-neutral">{step.title}</div>
                <div className="text-xs text-neutral-muted">{step.kind}</div>
                {step.outputs.length === 1 ? (
                  <DiagramPort value={`${key}:0`} side="right" />
                ) : step.outputs.length > 1 ? (
                  <div className="mt-2 flex flex-col gap-1 border-t border-neutral pt-2">
                    {step.outputs.map((output, index) => (
                      <div key={output} className="relative text-right text-xs text-neutral-muted">
                        {output}
                        <DiagramPort value={`${key}:${index}`} side="right" className="-right-3" />
                      </div>
                    ))}
                  </div>
                ) : null}
              </DiagramNode>
            ))}
          </DiagramContent>
          <DiagramControls>
            <DiagramZoomOut />
            <DiagramZoomReset />
            <DiagramZoomIn />
            <DiagramFit />
            {locked ? null : (
              <ToolbarButton onClick={() => diagram.layout(arrange)}>Arrange</ToolbarButton>
            )}
          </DiagramControls>
          <DiagramMinimap />
        </DiagramSurface>
      </Diagram>
      <p className="text-xs text-neutral-muted" aria-live="polite">
        {released
          ? `A wire from ${released.from} was let go at ${Math.round(released.point.x)}, ${Math.round(released.point.y)}.`
          : 'Drag from a port to another step, or let it go on the empty canvas.'}{' '}
        {selection.length > 0 ? `Selected: ${selection.join(', ')}.` : ''}
      </p>
    </div>
  );
}
