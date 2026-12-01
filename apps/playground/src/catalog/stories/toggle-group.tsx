import { LayoutGridIcon, ListIcon, TableIcon } from 'lucide-react';

import { Toggle } from '@jobber-space/components/toggle';
import { ToggleGroup } from '@jobber-space/components/toggle-group';

import { attributes, boolean, options } from '../controls';
import { defineStory } from '../story';

const controls = {
  orientation: options(['horizontal', 'vertical']),
  icons: boolean(),
  disabled: boolean(),
};

const views = [
  { value: 'list', label: 'List', Icon: ListIcon, icon: 'ListIcon' },
  { value: 'grid', label: 'Grid', Icon: LayoutGridIcon, icon: 'LayoutGridIcon' },
  { value: 'table', label: 'Table', Icon: TableIcon, icon: 'TableIcon' },
];

export const toggleGroupStory = defineStory({
  slug: 'toggle-group',
  name: 'ToggleGroup',
  category: 'actions',
  about: 'A segmented control: toggles side by side, one of them always chosen',
  module: '@jobber-space/components/toggle-group',
  imports: 'ToggleGroup',
  controls,
  compact: true,
  matrix: ['orientation', 'icons'],
  render: ({ orientation, icons, disabled }) => (
    <ToggleGroup
      aria-label="View"
      defaultValue={['list']}
      orientation={orientation}
      disabled={disabled}
    >
      {views.map(({ value, label, Icon }) => (
        <Toggle key={value} value={value} aria-label={icons ? label : undefined}>
          {icons ? <Icon aria-hidden /> : label}
        </Toggle>
      ))}
    </ToggleGroup>
  ),
  code: (values) => {
    const toggles = views.map(({ value, label, icon }) =>
      values.icons
        ? `  <Toggle value="${value}" aria-label="${label}">\n    <${icon} aria-hidden />\n  </Toggle>`
        : `  <Toggle value="${value}">${label}</Toggle>`,
    );

    return `<ToggleGroup aria-label="View" defaultValue={['list']}${attributes(controls, values, ['orientation', 'disabled'])}>\n${toggles.join('\n')}\n</ToggleGroup>`;
  },
});
