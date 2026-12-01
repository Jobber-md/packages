import { ArchiveIcon, DownloadIcon } from 'lucide-react';

import {
  ActionBar,
  ActionBarActions,
  ActionBarClear,
  ActionBarCount,
} from '@jobber-space/components/action-bar';
import { Button } from '@jobber-space/components/button';

import { boolean, text } from '../controls';
import { defineStory } from '../story';

const controls = {
  count: text('3 chosen'),
  archive: boolean(true),
};

export const actionBarStory = defineStory({
  slug: 'action-bar',
  name: 'ActionBar',
  category: 'actions',
  about:
    'What to do with the chosen rows: it floats over the bottom of a list while any are chosen',
  module: '@jobber-space/components/action-bar',
  imports: 'ActionBar, ActionBarActions, ActionBarClear, ActionBarCount',
  controls,
  render: ({ count, archive }) => (
    <div className="w-full max-w-2xl">
      <ActionBar aria-label={count}>
        <ActionBarCount>{count}</ActionBarCount>
        <ActionBarActions>
          <Button size="sm" variant="outline" tone="neutral">
            <DownloadIcon aria-hidden />
            Export
          </Button>
          {archive && (
            <Button size="sm" tone="danger">
              <ArchiveIcon aria-hidden />
              Archive
            </Button>
          )}
        </ActionBarActions>
        <ActionBarClear aria-label="Clear the selection" />
      </ActionBar>
    </div>
  ),
  code: (values) =>
    `{chosen.length > 0 ? (\n  <ActionBar aria-label="${values.count}">\n    <ActionBarCount>${values.count}</ActionBarCount>\n    <ActionBarActions>\n      <Button size="sm" variant="outline" tone="neutral">…Export</Button>${values.archive ? '\n      <Button size="sm" tone="danger">…Archive</Button>' : ''}\n    </ActionBarActions>\n    <ActionBarClear aria-label="Clear the selection" onClick={clear} />\n  </ActionBar>\n) : null}`,
});
