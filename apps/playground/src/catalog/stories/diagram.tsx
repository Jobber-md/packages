import { themeVariants } from '@jobber-space/components/variants';

import { boolean, given, look, options } from '../controls';
import { DiagramChartDemo } from '../demos/diagram-chart-demo';
import { DiagramEditorDemo } from '../demos/diagram-editor-demo';
import { defineStory } from '../story';

const controls = {
  example: options(['editor', 'chart']),
  wheel: options(['pan', 'zoom']),
  places: options(['layout', 'positions']),
  path: options(['smoothstep', 'bezier']),
  background: look(themeVariants['diagram-background'].variant),
  locked: boolean(),
};

const editorCode = (values: { wheel: string; path: string; background: string; locked: boolean }) =>
  `<Diagram positions={positions} onPositionsChange={setPositions} onConnect={wire} onConnectEnd={askWhatGoesThere} onSourceDrop={addStep}${values.locked ? ' locked' : ''}${values.wheel === 'pan' ? '' : ` wheel="${values.wheel}"`} grid={10} controller={diagram} className="flex gap-3">\n  {blocks.map((block) => (\n    <DiagramSource key={block.type} value={block.type}>{block.label}</DiagramSource>\n  ))}\n  <DiagramSurface aria-label="Order pipeline"${values.background === 'dots' ? '' : ` background="${values.background}"`} className="h-[420px] rounded-lg border">\n    <DiagramContent>\n      {edges.map((edge) => (\n        <DiagramEdge key={edge.value} value={edge.value} from={edge.from} to={edge.to}${values.path === 'smoothstep' ? '' : ` path="${values.path}"`}>\n          <DiagramEdgeLabel>{edge.label}</DiagramEdgeLabel>\n        </DiagramEdge>\n      ))}\n      {steps.map((step) => (\n        <DiagramNode key={step.id} value={step.id} className="w-52 border bg-surface p-3">\n          <DiagramNodeToolbar>\n            <ToolbarButton aria-label="Delete" onClick={() => remove(step.id)}><Trash2Icon /></ToolbarButton>\n          </DiagramNodeToolbar>\n          <DiagramPort value={\`\${step.id}:in\`} side="left" />\n          {step.title}\n          <DiagramPort value={\`\${step.id}:0\`} side="right" />\n        </DiagramNode>\n      ))}\n    </DiagramContent>\n    <DiagramControls>\n      <DiagramZoomOut />\n      <DiagramZoomReset />\n      <DiagramZoomIn />\n      <DiagramFit />\n      <ToolbarButton onClick={() => diagram.layout((nodes, edges) => layoutLayered(nodes, edges, { straighten: true }).positions)}>Arrange</ToolbarButton>\n    </DiagramControls>\n    <DiagramMinimap />\n  </DiagramSurface>\n</Diagram>`;

const chartCode = (values: { wheel: string; background: string; places: string }) =>
  `<Diagram${values.places === 'positions' ? ' positions={placesOfTheTeams} glide' : ' layout={(nodes) => layoutTree(withParents(nodes), { stack: { when: isSmallTeam } }).positions}'} onViewChange={(view) => setTiles(view.zoom < 0.5)} onResize={fitOnce} insets={{ top: 60, right: 216, bottom: 40 }} move={alongTheTree}${values.wheel === 'pan' ? '' : ` wheel="${values.wheel}"`} onNodeDrop={moveUnder} canDragNode={(key) => key !== root} canDropNode={(key, target) => !within(target, key)} controller={chart}>\n  <DiagramSurface aria-label="Teams"${values.background === 'dots' ? '' : ` background="${values.background}"`} className="h-[460px] rounded-lg border">\n    <DiagramContent role="tree" aria-label="Teams">\n      {links.map((link) => (\n        <DiagramEdge\n          key={link.child}\n          value={link.child}\n          from={\`\${link.parent}:out\`}\n          to={link.stacked ? \`\${link.child}:side\` : \`\${link.child}:in\`}\n          arrow={false}\n          bend={link.stacked ? { source: 28, target: 12 } : 28}\n        />\n      ))}\n      {teams.map((team) => (\n        <DiagramNode key={team.id} value={team.id} id={\`team-\${team.id}\`} aria-level={team.level} aria-expanded={team.open} className="w-52 data-drop-over:border-primary">\n          <DiagramPort value={\`\${team.id}:in\`} side="top" className="invisible" />\n          {team.name}\n          <DiagramPort value={\`\${team.id}:out\`} side="bottom" className="invisible" />\n        </DiagramNode>\n      ))}\n    </DiagramContent>\n    <DiagramDragPreview>{({ dragging }) => <Card>{names[dragging ?? '']}</Card>}</DiagramDragPreview>\n    <DiagramControls position="top-left">\n      <DiagramZoomOut />\n      <DiagramZoomReset />\n      <DiagramZoomIn />\n      <ToolbarButton onClick={() => chart.fit({ animate: true })}>Fit</ToolbarButton>\n    </DiagramControls>\n    <DiagramMinimap position="top-right" />\n    <p className="absolute inset-x-3 bottom-2">{path}</p>\n  </DiagramSurface>\n</Diagram>`;

export const diagramStory = defineStory({
  slug: 'diagram',
  name: 'Diagram',
  category: 'data',
  about:
    'Nodes on a canvas that pans and zooms, joined by wires: an editor of steps, or a chart of a tree laid out from its measured cards',
  module: '@jobber-space/components/diagram',
  imports:
    'Diagram, DiagramContent, DiagramControls, DiagramDragPreview, DiagramEdge, DiagramEdgeLabel, DiagramFit, DiagramMinimap, DiagramNode, DiagramNodeToolbar, DiagramPort, DiagramSource, DiagramSurface, DiagramZoomIn, DiagramZoomOut, DiagramZoomReset, createDiagramController',
  controls,
  render: ({ example, wheel, places, path, background, locked }) =>
    example === 'chart' ? (
      <DiagramChartDemo wheel={wheel} background={given(background)} places={places} />
    ) : (
      <DiagramEditorDemo path={path} background={given(background)} locked={locked} wheel={wheel} />
    ),
  code: (values) => (values.example === 'chart' ? chartCode(values) : editorCode(values)),
});
