import { boolean } from '../controls';
import { ActionBarDemo } from '../demos/action-bar-demo';
import { defineStory } from '../story';

const controls = {
  archive: boolean(true),
};

export const actionBarStory = defineStory({
  slug: 'action-bar',
  name: 'ActionBar',
  category: 'actions',
  about: 'What to do with the chosen rows: it rises over the bottom of a list while any are chosen',
  module: '@jobber-space/components/action-bar',
  imports: 'ActionBar, ActionBarClear, ActionBarLabel',
  controls,
  render: ({ archive }) => <ActionBarDemo archive={archive} />,
  code: (values) =>
    `<ActionBar\n  aria-label={\`\${count} chosen\`}\n  open={chosen.length > 0}\n  onOpenChange={(open) => !open && setChosen([])}\n>\n  <ActionBarLabel>{count} chosen</ActionBarLabel>\n  <Separator orientation="vertical" />\n  <Button size="sm" variant="outline" tone="neutral">…Export</Button>${values.archive ? '\n  <Button size="sm" tone="danger">…Archive</Button>' : ''}\n  <Separator orientation="vertical" />\n  <ActionBarClear aria-label="Clear the selection" />\n</ActionBar>`,
});
