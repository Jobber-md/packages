'use client';

import { useRef } from 'react';

import {
  Diagram,
  DiagramContent,
  DiagramControls,
  DiagramEdge,
  DiagramEdgeLabel,
  DiagramNode,
  DiagramPort,
  DiagramSurface,
  createDiagramController,
} from '@jobber-space/components/diagram';
import type { DiagramLayout } from '@jobber-space/components/diagram';
import { layoutLayered } from '@jobber-space/components/diagram-layout';

// An invented refund's way through a shop's support, step by step.
const steps = [
  { id: 'request', title: 'Refund requested', kind: 'Customer' },
  { id: 'review', title: 'Check the order', kind: 'Support' },
  { id: 'approve', title: 'Refund the card', kind: 'Finance' },
  { id: 'decline', title: 'Explain why not', kind: 'Support' },
  { id: 'close', title: 'Close the ticket', kind: 'Support' },
];

const links = [
  { from: 'request', to: 'review' },
  { from: 'review', to: 'approve', label: 'Within 30 days' },
  { from: 'review', to: 'decline', label: 'Too late' },
  { from: 'approve', to: 'close' },
  { from: 'decline', to: 'close' },
];

// The steps in columns, left to right, from their measured sizes: no positions to keep.
const arrange: DiagramLayout = (nodes, edges) =>
  layoutLayered(nodes, edges, { straighten: true }).positions;

const flow = createDiagramController();

export default function Flow() {
  const fitted = useRef(false);

  return (
    <Diagram
      layout={arrange}
      // A picture of the process to read, not to edit: it still pans and zooms.
      locked
      controller={flow}
      onResize={() => {
        // The whole flow in view once the frame has its size; the fit waits for the layout.
        if (!fitted.current) {
          fitted.current = true;
          flow.fit();
        }
      }}
      className="w-full max-w-3xl"
    >
      <DiagramSurface
        aria-label="Refund process"
        className="h-80 rounded-lg border border-neutral bg-surface-muted"
      >
        <DiagramContent>
          {links.map((link) => (
            <DiagramEdge
              key={`${link.from}-${link.to}`}
              value={`${link.from}-${link.to}`}
              from={`${link.from}:out`}
              to={`${link.to}:in`}
            >
              {link.label ? (
                <DiagramEdgeLabel className="rounded-md bg-surface px-1.5 py-0.5 text-xs text-neutral-muted">
                  {link.label}
                </DiagramEdgeLabel>
              ) : null}
            </DiagramEdge>
          ))}
          {steps.map((step) => (
            <DiagramNode
              key={step.id}
              value={step.id}
              className="w-44 rounded-lg border border-neutral bg-surface p-3 shadow-raised"
            >
              <DiagramPort value={`${step.id}:in`} side="left" className="invisible" />
              <div className="text-sm font-medium text-neutral">{step.title}</div>
              <div className="text-xs text-neutral-muted">{step.kind}</div>
              <DiagramPort value={`${step.id}:out`} side="right" className="invisible" />
            </DiagramNode>
          ))}
        </DiagramContent>
        <DiagramControls />
      </DiagramSurface>
    </Diagram>
  );
}
