import { KanbanIcon, LayoutGridIcon, ListIcon } from 'lucide-react';

import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from '@jobber-space/components/segmented-control';
import { segmentedControlStyles } from '@jobber-space/components/segmented-control/styles';

import { attributes, boolean, variantsOf } from '../controls';
import { defineStory } from '../story';

const controls = {
  ...variantsOf(segmentedControlStyles, ['size']),
  icons: boolean(),
  disabled: boolean(),
};

const views = [
  { value: 'list', label: 'List', icon: ListIcon },
  { value: 'grid', label: 'Grid', icon: LayoutGridIcon },
  { value: 'board', label: 'Board', icon: KanbanIcon },
];

export const segmentedControlStory = defineStory({
  slug: 'segmented-control',
  name: 'SegmentedControl',
  category: 'inputs',
  about: 'One choice of a few as a row of buttons, the checked one raised on a sliding surface',
  module: '@jobber-space/components/segmented-control',
  imports: 'SegmentedControl, SegmentedControlIndicator, SegmentedControlItem',
  controls,
  compact: true,
  matrix: ['size', 'icons'],
  render: ({ size, icons, disabled }) => (
    <SegmentedControl aria-label="View" size={size} defaultValue="list" disabled={disabled}>
      <SegmentedControlIndicator />
      {views.map((view) => (
        <SegmentedControlItem key={view.value} value={view.value}>
          {icons && <view.icon aria-hidden />}
          {view.label}
        </SegmentedControlItem>
      ))}
    </SegmentedControl>
  ),
  code: (values) =>
    `<SegmentedControl aria-label="View"${attributes(controls, values, ['size'])} defaultValue="list"${attributes(controls, values, ['disabled'])}>\n  <SegmentedControlIndicator />\n  <SegmentedControlItem value="list">${values.icons ? '\n    <ListIcon aria-hidden />\n    List\n  ' : 'List'}</SegmentedControlItem>\n  <SegmentedControlItem value="grid">${values.icons ? '\n    <LayoutGridIcon aria-hidden />\n    Grid\n  ' : 'Grid'}</SegmentedControlItem>\n  …\n</SegmentedControl>`,
});
