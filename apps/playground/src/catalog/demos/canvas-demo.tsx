'use client';

import { MaximizeIcon, MinusIcon, PlusIcon } from 'lucide-react';
import { useRef } from 'react';

import {
  Canvas,
  CanvasItem,
  CanvasMinimap,
  CanvasMinimapView,
  CanvasPane,
  CanvasWorld,
  CanvasZoom,
} from '@jobber-space/components/canvas';
import type { CanvasActions } from '@jobber-space/components/canvas';
import { IconButton } from '@jobber-space/components/icon-button';

/*
 * A Canvas on its own (the org chart is its real use): nine teams in a grid, no `move`, so
 * the arrows go to the nearest box on screen. The wheel zooms, Shift with the wheel moves,
 * + − 0 zoom while a box has the focus; a press on empty space or the mini-map moves the view.
 */

const WORLD = { width: 960, height: 640 };

const BOX = { width: 200, height: 96 };

const teams = [
  'Hotline',
  'Telesales',
  'Retention',
  'Returns',
  'Billing',
  'Chat',
  'Email',
  'Quality',
  'Training',
];

const boxes = Array.from({ length: 9 }, (_, index) => ({
  key: `team-${index + 1}`,
  label: teams[index] ?? `Team ${index + 1}`,
  x: 80 + (index % 3) * 300,
  y: 80 + Math.floor(index / 3) * 200,
}));

export function CanvasDemo({ toolbar, minimap }: { toolbar: boolean; minimap: boolean }) {
  const canvas = useRef<CanvasActions>(null);

  const fit = () =>
    canvas.current?.fit(
      { left: 0, top: 0, right: WORLD.width, bottom: WORLD.height },
      { padding: 24, animate: true },
    );

  return (
    <Canvas actionsRef={canvas} minZoom={0.4} maxZoom={2} className="h-96 w-full max-w-2xl">
      <CanvasPane className="scroll-p-6">
        <CanvasWorld aria-label="Teams" style={WORLD}>
          {boxes.map((box) => (
            <CanvasItem
              key={box.key}
              value={box.key}
              aria-label={box.label}
              className="absolute flex items-center justify-center rounded-lg border border-neutral bg-surface text-md font-medium text-neutral shadow-raised focus-ring"
              style={{ left: box.x, top: box.y, ...BOX }}
            >
              {box.label}
            </CanvasItem>
          ))}
        </CanvasWorld>
      </CanvasPane>

      {(toolbar || minimap) && (
        <div className="absolute right-3 bottom-3 flex items-end gap-2">
          {toolbar && (
            <div className="flex flex-col items-center gap-0.5 rounded-lg border border-neutral bg-surface p-0.5 shadow-raised">
              <IconButton
                size="sm"
                aria-label="Zoom in"
                onClick={() => canvas.current?.zoomBy(1.25, { animate: true })}
              >
                <PlusIcon aria-hidden />
              </IconButton>
              <CanvasZoom className="py-0.5 text-2xs text-neutral-muted" />
              <IconButton
                size="sm"
                aria-label="Zoom out"
                onClick={() => canvas.current?.zoomBy(0.8, { animate: true })}
              >
                <MinusIcon aria-hidden />
              </IconButton>
              <IconButton size="sm" aria-label="Fit" onClick={fit}>
                <MaximizeIcon aria-hidden />
              </IconButton>
            </div>
          )}
          {minimap && (
            <CanvasMinimap
              width={WORLD.width}
              height={WORLD.height}
              className="h-24 w-36 rounded-lg border border-neutral bg-surface p-1.5"
            >
              {boxes.map((box) => (
                <rect
                  key={box.key}
                  x={box.x}
                  y={box.y}
                  rx={10}
                  {...BOX}
                  className="fill-(--border-color-control)"
                />
              ))}
              <CanvasMinimapView />
            </CanvasMinimap>
          )}
        </div>
      )}
    </Canvas>
  );
}
