import { Frame, FramePanel } from '@jobber-space/components/frame';

import { options, text } from '../controls';
import { defineStory } from '../story';

const controls = {
  panels: options(['one', 'two']),
  title: text('Sign in to continue'),
};

export const frameStory = defineStory({
  slug: 'frame',
  name: 'Frame',
  category: 'layout',
  about: 'White panels on a grey band, their corners concentric at any roundness',
  module: '@jobber-space/components/frame',
  imports: 'Frame, FramePanel',
  controls,
  matrix: ['panels'],
  render: ({ panels, title }) =>
    panels === 'one' ? (
      <Frame className="w-80">
        <FramePanel className="flex flex-col gap-1 p-4">
          <p className="text-md font-medium text-neutral">{title}</p>
          <p className="text-md text-neutral-muted">Use the email your trainer invited.</p>
        </FramePanel>
      </Frame>
    ) : (
      <Frame className="flex w-80 flex-col gap-(--frame-inset)">
        <FramePanel className="flex flex-col gap-1 p-4">
          <p className="text-md font-medium text-neutral">{title}</p>
          <p className="text-md text-neutral-muted">Use the email your trainer invited.</p>
        </FramePanel>
        <FramePanel className="p-4 text-md text-neutral-muted">
          No account yet? Ask your team lead.
        </FramePanel>
      </Frame>
    ),
  code: (values) =>
    values.panels === 'one'
      ? `<Frame>\n  <FramePanel>\n    <p>${values.title}</p>\n    …\n  </FramePanel>\n</Frame>`
      : `<Frame className="flex flex-col gap-(--frame-inset)">\n  <FramePanel>\n    <p>${values.title}</p>\n    …\n  </FramePanel>\n  <FramePanel>…</FramePanel>\n</Frame>`,
});
