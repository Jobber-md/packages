import { boolean, options } from '../controls';
import { FlowDemo } from '../demos/flow-demo';
import { defineStory } from '../story';

const controls = {
  path: options(['smoothstep', 'bezier']),
  background: options(['dots', 'lines', 'none']),
  locked: boolean(),
};

export const flowStory = defineStory({
  slug: 'flow',
  name: 'Flow',
  category: 'data',
  about: 'Nodes on a canvas that pans and zooms, moved and joined by wires',
  module: '@jobber-space/components/flow',
  imports:
    'Flow, FlowContent, FlowControls, FlowEdge, FlowEdgeLabel, FlowMinimap, FlowNode, FlowNodeToolbar, FlowPort, FlowSource, FlowSurface, createFlowController',
  controls,
  render: ({ path, background, locked }) => (
    <FlowDemo path={path} background={background} locked={locked} />
  ),
  code: (values) =>
    `<Flow positions={positions} onPositionsChange={setPositions} onConnect={wire} onConnectEnd={askWhatGoesThere} onSourceDrop={addStep}${values.locked ? ' locked' : ''} grid={10} controller={flow} className="flex gap-3">\n  {blocks.map((block) => (\n    <FlowSource key={block.type} value={block.type}>{block.label}</FlowSource>\n  ))}\n  <FlowSurface aria-label="Order pipeline"${values.background === 'dots' ? '' : ` background="${values.background}"`} className="h-[420px] rounded-lg border">\n    <FlowContent>\n      {edges.map((edge) => (\n        <FlowEdge key={edge.value} value={edge.value} from={edge.from} to={edge.to}${values.path === 'smoothstep' ? '' : ` path="${values.path}"`}>\n          <FlowEdgeLabel>{edge.label}</FlowEdgeLabel>\n        </FlowEdge>\n      ))}\n      {steps.map((step) => (\n        <FlowNode key={step.id} value={step.id} className="w-52 border bg-surface p-3">\n          <FlowNodeToolbar>\n            <ToolbarButton aria-label="Delete" onClick={() => remove(step.id)}><Trash2Icon /></ToolbarButton>\n          </FlowNodeToolbar>\n          <FlowPort value={\`\${step.id}:in\`} side="left" />\n          {step.title}\n          <FlowPort value={\`\${step.id}:0\`} side="right" />\n        </FlowNode>\n      ))}\n    </FlowContent>\n    <FlowControls />\n    <FlowMinimap />\n  </FlowSurface>\n</Flow>`,
});
