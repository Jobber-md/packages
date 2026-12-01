import { Frame, FramePanel } from '@jobber-space/components/frame';
import { GradientMesh } from '@jobber-space/components/gradient-mesh';

import { boolean } from '../controls';
import { defineStory } from '../story';

const controls = {
  panel: boolean(true),
};

export const gradientMeshStory = defineStory({
  slug: 'gradient-mesh',
  name: 'GradientMesh',
  category: 'display',
  about: 'The brand’s glows drifting slowly behind a whole page, as on the sign-in pages',
  module: '@jobber-space/components/gradient-mesh',
  imports: 'GradientMesh',
  controls,
  // Fixed to the viewport in an app; here `absolute` keeps it in the stage's box.
  render: ({ panel }) => (
    <div className="relative isolate flex h-64 w-full max-w-2xl items-center justify-center overflow-hidden rounded-xl border border-neutral p-4">
      <GradientMesh className="absolute" />
      {panel && (
        <Frame className="w-72">
          <FramePanel className="p-4 text-md text-neutral">
            Welcome back. Sign in to continue your training.
          </FramePanel>
        </Frame>
      )}
    </div>
  ),
  code: (values) =>
    `<div className="isolate">\n  <GradientMesh />${values.panel ? '\n  <Frame>\n    <FramePanel>…</FramePanel>\n  </Frame>' : ''}\n</div>`,
});
