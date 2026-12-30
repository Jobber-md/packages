import {
  DataList,
  DataListItem,
  DataListItemLabel,
  DataListItemValue,
} from '@jobber-space/components/data-list';
import { themeVariants } from '@jobber-space/components/variants';

import { attributes, boolean, given, look } from '../controls';
import { defineStory } from '../story';

const controls = {
  layout: look(themeVariants['data-list'].layout),
  size: look(themeVariants['data-list'].size),
  end: boolean(),
};

const facts = [
  ['Department', 'Customer care · Hotline'],
  ['Position', 'First-line operator'],
  ['Interface language', 'Română'],
  ['Pass mark', '80 %'],
] as const;

export const dataListStory = defineStory({
  slug: 'data-list',
  name: 'DataList',
  category: 'data',
  about:
    'Labelled values: a person’s facts, a test’s terms; each label above its value, or beside it',
  module: '@jobber-space/components/data-list',
  imports: 'DataList, DataListItem, DataListItemLabel, DataListItemValue',
  controls,
  render: ({ layout, size, end }) => (
    <DataList layout={given(layout)} size={given(size)} className="w-72">
      {facts.map(([label, value]) => (
        <DataListItem key={label}>
          <DataListItemLabel>{label}</DataListItemLabel>
          <DataListItemValue className={end ? 'text-end font-medium tabular-nums' : undefined}>
            {value}
          </DataListItemValue>
        </DataListItem>
      ))}
    </DataList>
  ),
  code: (values) =>
    `<DataList${attributes(controls, values, ['layout', 'size'])}>\n  <DataListItem>\n    <DataListItemLabel>Department</DataListItemLabel>\n    <DataListItemValue${values.end ? ' className="text-end font-medium tabular-nums"' : ''}>Customer care · Hotline</DataListItemValue>\n  </DataListItem>\n  …\n</DataList>`,
});
