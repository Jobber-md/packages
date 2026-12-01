import { boolean } from '../controls';
import { CanvasDemo } from '../demos/canvas-demo';
import { defineStory } from '../story';

const controls = {
  toolbar: boolean(true),
  minimap: boolean(true),
};

export const canvasStory = defineStory({
  slug: 'canvas',
  name: 'Canvas',
  category: 'layout',
  about: 'A world of boxes to pan and zoom, one tab stop between them, with a mini-map',
  module: '@jobber-space/components/canvas',
  imports:
    'Canvas, type CanvasActions, CanvasItem, CanvasMinimap, CanvasMinimapView, CanvasPane, CanvasWorld, CanvasZoom',
  controls,
  render: ({ toolbar, minimap }) => <CanvasDemo toolbar={toolbar} minimap={minimap} />,
  code: (values) =>
    `const canvas = useRef<CanvasActions>(null);\n\n<Canvas actionsRef={canvas} minZoom={0.4} maxZoom={2} className="h-96">\n  <CanvasPane>\n    <CanvasWorld aria-label="Teams" style={{ width: 960, height: 640 }}>\n      <CanvasItem value="team-1" aria-label="Hotline" style={{ left: 80, top: 80 }}>Hotline</CanvasItem>\n      …\n    </CanvasWorld>\n  </CanvasPane>${values.toolbar ? '\n  <div className="absolute right-3 bottom-3">\n    <IconButton aria-label="Zoom in" onClick={() => canvas.current?.zoomBy(1.25)}>…</IconButton>\n    <CanvasZoom />\n    …\n  </div>' : ''}${values.minimap ? '\n  <CanvasMinimap width={960} height={640}>\n    <rect … />\n    <CanvasMinimapView />\n  </CanvasMinimap>' : ''}\n</Canvas>`,
});
