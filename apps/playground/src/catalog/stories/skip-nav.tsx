import { Button } from '@jobber-space/components/button';
import { SkipNav } from '@jobber-space/components/skip-nav';

import { text } from '../controls';
import { defineStory } from '../story';

const controls = {
  label: text('Skip to content'),
};

export const skipNavStory = defineStory({
  slug: 'skip-nav',
  name: 'SkipNav',
  category: 'actions',
  about:
    'The page’s first Tab stop, hidden until focused: it jumps past the sidebar to the content',
  module: '@jobber-space/components/skip-nav',
  imports: 'SkipNav',
  controls,
  render: ({ label }) => (
    <div className="flex flex-col items-start gap-2">
      <Button variant="outline" tone="neutral">
        Focus here, then press Tab
      </Button>
      <SkipNav href="#top">{label}</SkipNav>
      <p className="max-w-xs text-sm text-neutral-muted">
        The link shows in the window’s top corner while it has the focus.
      </p>
    </div>
  ),
  code: (values) =>
    `${values.label === 'Skip to content' ? '<SkipNav href="#content" />' : `<SkipNav href="#content">${values.label}</SkipNav>`}\n…\n<main id="content" tabIndex={-1}>…</main>`,
});
