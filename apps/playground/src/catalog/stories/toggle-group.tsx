import { LayoutGridIcon, ListIcon, TableIcon } from 'lucide-react';

import { Toggle } from '@jobber-space/components/toggle';
import { ToggleGroup } from '@jobber-space/components/toggle-group';
import { toggleGroupStyles } from '@jobber-space/components/toggle-group/styles';

import { attributes, boolean, options, variantsOf } from '../controls';
import { defineStory } from '../story';

const controls = {
  ...variantsOf(toggleGroupStyles, ['variant']),
  multiple: boolean(),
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
  about: 'Toggles that belong together: a segmented control, or a row of toggle buttons',
  module: '@jobber-space/components/toggle-group',
  imports: 'ToggleGroup',
  controls,
  compact: 'orientation',
  render: ({ variant, multiple, orientation, icons, disabled }) => (
    <ToggleGroup
      // A new mode starts over: defaultValue is read once.
      key={`${variant}-${multiple}`}
      variant={variant}
      multiple={multiple}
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

    return `<ToggleGroup aria-label="View" defaultValue={['list']}${attributes(controls, values, ['variant', 'multiple', 'orientation', 'disabled'])}>\n${toggles.join('\n')}\n</ToggleGroup>`;
  },
});
