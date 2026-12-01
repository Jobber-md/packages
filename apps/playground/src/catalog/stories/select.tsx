import { Field, FieldLabel } from '@jobber-space/components/field';
import {
  Select,
  SelectClear,
  SelectContent,
  SelectIcon,
  SelectItem,
  SelectTrigger,
  SelectTriggerGroup,
  SelectValue,
} from '@jobber-space/components/select';

import { attributes, boolean } from '../controls';
import { defineStory } from '../story';

const controls = {
  chosen: boolean(true),
  clear: boolean(),
  counts: boolean(),
  disabled: boolean(),
  invalid: boolean(),
};

const departments = [
  { value: 'care', label: 'Customer care', count: 42 },
  { value: 'sales', label: 'Sales', count: 18 },
  { value: 'quality', label: 'Quality', count: 6 },
  { value: 'training', label: 'Training', count: 4 },
  { value: 'it', label: 'IT support', count: 9 },
];

const items = departments.map(({ value, label }) => ({ value, label }));

export const selectStory = defineStory({
  slug: 'select',
  name: 'Select',
  category: 'inputs',
  about: 'One choice from a list, behind a trigger that shows it',
  module: '@jobber-space/components/select',
  imports:
    'Select, SelectClear, SelectContent, SelectIcon, SelectItem, SelectTrigger, SelectTriggerGroup, SelectValue',
  controls,
  matrix: ['chosen', 'clear'],
  render: ({ chosen, clear, counts, disabled, invalid }) => {
    const trigger = (
      <SelectTrigger className={clear ? undefined : 'w-56'}>
        <SelectValue placeholder="Choose a department" />
        <SelectIcon />
      </SelectTrigger>
    );

    return (
      <Field invalid={invalid} className="w-56">
        <FieldLabel>Department</FieldLabel>
        <Select
          items={items}
          defaultValue={chosen ? 'care' : null}
          disabled={disabled}
          // A new default needs a new select: it is read once.
          key={String(chosen)}
        >
          {clear ? (
            <SelectTriggerGroup className="w-56">
              {trigger}
              <SelectClear aria-label="Clear department" />
            </SelectTriggerGroup>
          ) : (
            trigger
          )}
          <SelectContent>
            {departments.map((department) => (
              <SelectItem
                key={department.value}
                value={department.value}
                count={counts ? department.count : undefined}
              >
                {department.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
    );
  },
  code: (values) => {
    const trigger = `<SelectTrigger>\n      <SelectValue placeholder="Choose a department" />\n      <SelectIcon />\n    </SelectTrigger>`;

    const group = values.clear
      ? `<SelectTriggerGroup className="w-56">\n    ${trigger.replaceAll('\n', '\n  ')}\n    <SelectClear aria-label="Clear department" />\n  </SelectTriggerGroup>`
      : trigger
          .replace('<SelectTrigger>', '<SelectTrigger className="w-56">')
          .replaceAll('\n  ', '\n');

    return `<Field${attributes(controls, values, ['invalid'])}>\n  <FieldLabel>Department</FieldLabel>\n  <Select items={departments}${values.chosen ? ' defaultValue="care"' : ''}${attributes(controls, values, ['disabled'])}>\n    ${group.replaceAll('\n', '\n  ')}\n    <SelectContent>\n      <SelectItem value="care"${values.counts ? ' count={42}' : ''}>Customer care</SelectItem>\n      …\n    </SelectContent>\n  </Select>\n</Field>`;
  },
});
