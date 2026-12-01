import { Chip, ChipCount, ChipGroup } from '@jobber-space/components/chip';
import { chipStyles } from '@jobber-space/components/chip/styles';

import { attributes, boolean, variantsOf } from '../controls';
import { defineStory } from '../story';

const controls = {
  ...variantsOf(chipStyles, ['surface', 'size']),
  counts: boolean(true),
};

const chips = [
  { value: 'all', label: 'All', count: 24 },
  { value: 'tests', label: 'Tests', count: 9 },
  { value: 'courses', label: 'Courses', count: 15 },
];

export const chipStory = defineStory({
  slug: 'chip',
  name: 'Chip',
  category: 'inputs',
  about: 'Round filters that stay pressed, in a row: on the grey page or the brand’s strip',
  module: '@jobber-space/components/chip',
  imports: 'Chip, ChipCount, ChipGroup',
  controls,
  matrix: ['surface', 'size'],
  stage: ({ surface }) => (surface === 'brand' ? 'brand' : 'surface'),
  render: ({ surface, size, counts }) => (
    <ChipGroup aria-label="Categories" surface={surface} size={size} defaultValue={['all']}>
      {chips.map((chip) => (
        <Chip key={chip.value} value={chip.value}>
          {chip.label}
          {counts && <ChipCount>{chip.count}</ChipCount>}
        </Chip>
      ))}
    </ChipGroup>
  ),
  code: (values) =>
    `<ChipGroup aria-label="Categories"${attributes(controls, values, ['surface', 'size'])} defaultValue={['all']}>\n  <Chip value="all">All${values.counts ? '<ChipCount>24</ChipCount>' : ''}</Chip>\n  <Chip value="tests">Tests${values.counts ? '<ChipCount>9</ChipCount>' : ''}</Chip>\n</ChipGroup>`,
});
