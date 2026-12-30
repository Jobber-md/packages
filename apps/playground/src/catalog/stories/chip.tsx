import { Chip, ChipCount, ChipGroup } from '@jobber-space/components/chip';
import { themeVariants } from '@jobber-space/components/variants';

import { attributes, boolean, given, look, options } from '../controls';
import { defineStory } from '../story';

const controls = {
  variant: look(themeVariants['chip-group'].variant),
  tone: options(themeVariants['chip-group'].tone, 'primary'),
  size: look(themeVariants['chip-group'].size),
  // Where the row stands, not a prop: the brand's strip sets white text, which `subtle` follows.
  stage: options(['page', 'brand']),
  counts: boolean(true),
  multiple: boolean(true),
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
  about: 'Round filters that stay pressed, in a row: outlined or subtle, pressed in a tone',
  module: '@jobber-space/components/chip',
  imports: 'Chip, ChipCount, ChipGroup',
  controls,
  stage: ({ stage }) => (stage === 'brand' ? 'brand' : 'surface'),
  render: ({ variant, tone, size, counts, multiple }) => (
    <ChipGroup
      aria-label="Categories"
      variant={given(variant)}
      tone={tone}
      size={given(size)}
      defaultValue={['all']}
      multiple={multiple}
    >
      {chips.map((chip) => (
        <Chip key={chip.value} value={chip.value}>
          {chip.label}
          {counts && <ChipCount>{chip.count}</ChipCount>}
        </Chip>
      ))}
    </ChipGroup>
  ),
  code: (values) =>
    `<ChipGroup aria-label="Categories"${attributes(controls, values, ['variant', 'tone', 'size'])} defaultValue={['all']}>\n  <Chip value="all">All${values.counts ? '<ChipCount>24</ChipCount>' : ''}</Chip>\n  <Chip value="tests">Tests${values.counts ? '<ChipCount>9</ChipCount>' : ''}</Chip>\n</ChipGroup>`,
});
