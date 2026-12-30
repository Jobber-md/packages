import { Field, FieldLabel } from '@jobber-space/components/field';
import {
  Select,
  SelectClear,
  SelectContent,
  SelectEmpty,
  SelectInput,
  SelectItem,
  SelectList,
  SelectSelectAll,
  SelectSeparator,
  SelectStatus,
  SelectTrigger,
  SelectTriggerGroup,
} from '@jobber-space/components/select';
import { themeVariants } from '@jobber-space/components/variants';

import { attributes, boolean, given, look } from '../controls';
import { defineStory } from '../story';

const controls = {
  size: look(themeVariants['select-trigger'].size),
  multiple: boolean(),
  chosen: boolean(true),
  clear: boolean(),
  counts: boolean(),
  descriptions: boolean(),
  search: boolean(),
  disabled: boolean(),
  invalid: boolean(),
};

const departments = [
  { value: 'care', label: 'Customer care', count: 42, description: 'Calls and chats' },
  { value: 'sales', label: 'Sales', count: 18, description: 'Offers and renewals' },
  { value: 'quality', label: 'Quality', count: 6, description: 'Listens to the calls' },
  { value: 'training', label: 'Training', count: 4, description: 'New callers' },
  { value: 'it', label: 'IT support', count: 9, description: 'Phones and accounts' },
];

const items = departments.map(({ value, label }) => ({ value, label }));

export const selectStory = defineStory({
  slug: 'select',
  name: 'Select',
  category: 'inputs',
  about: 'One choice from a list, behind a trigger that shows it',
  module: '@jobber-space/components/select',
  imports:
    'Select, SelectClear, SelectContent, SelectEmpty, SelectInput, SelectItem, SelectList, SelectSelectAll, SelectSeparator, SelectStatus, SelectTrigger, SelectTriggerGroup',
  controls,
  render: ({ size, multiple, chosen, clear, counts, descriptions, search, disabled, invalid }) => {
    const rows = departments.map((department) => (
      <SelectItem
        key={department.value}
        value={department.value}
        count={counts ? department.count : undefined}
        description={descriptions ? department.description : undefined}
      >
        {department.label}
      </SelectItem>
    ));

    // Several at once: "Select all" first, set apart by a line.
    const options = multiple ? (
      <>
        <SelectSelectAll />
        <SelectSeparator />
        {rows}
      </>
    ) : (
      rows
    );

    const trigger = (
      <SelectTrigger
        size={given(size)}
        placeholder="Choose a department"
        className={clear ? undefined : 'w-56'}
      />
    );

    return (
      <Field invalid={invalid} className="w-56">
        <FieldLabel>Department</FieldLabel>
        <Select
          // A new default needs a new select: it is read once.
          key={`${multiple}-${chosen}`}
          items={items}
          {...(multiple
            ? { multiple: true as const, defaultValue: chosen ? ['care'] : [] }
            : { defaultValue: chosen ? 'care' : null })}
          disabled={disabled}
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
            {search ? (
              <>
                <SelectInput aria-label="Search departments" placeholder="Search departments" />
                <SelectEmpty>No departments found.</SelectEmpty>
                <SelectList>{options}</SelectList>
                <SelectStatus />
              </>
            ) : (
              options
            )}
          </SelectContent>
        </Select>
      </Field>
    );
  },
  code: (values) => {
    const size = attributes(controls, values, ['size']);
    const trigger = `<SelectTrigger${size} placeholder="Choose a department" />`;

    const group = values.clear
      ? `<SelectTriggerGroup className="w-56">\n    ${trigger.replaceAll('\n', '\n  ')}\n    <SelectClear aria-label="Clear department" />\n  </SelectTriggerGroup>`
      : trigger
          .replace('<SelectTrigger', '<SelectTrigger className="w-56"')
          .replaceAll('\n  ', '\n');

    return `<Field${attributes(controls, values, ['invalid'])}>\n  <FieldLabel>Department</FieldLabel>\n  <Select items={departments}${values.multiple ? ` multiple${values.chosen ? " defaultValue={['care']}" : ''}` : values.chosen ? ' defaultValue="care"' : ''}${attributes(controls, values, ['disabled'])}>\n    ${group.replaceAll('\n', '\n  ')}\n    <SelectContent>${values.search ? '\n      <SelectInput aria-label="Search departments" placeholder="Search departments" />\n      <SelectEmpty>No departments found.</SelectEmpty>\n      <SelectList>' : ''}${values.multiple ? '\n      <SelectSelectAll />\n      <SelectSeparator />' : ''}\n      <SelectItem value="care"${values.counts ? ' count={42}' : ''}${values.descriptions ? ' description="Calls and chats"' : ''}>Customer care</SelectItem>\n      …${values.search ? '\n      </SelectList>\n      <SelectStatus />' : ''}\n    </SelectContent>\n  </Select>\n</Field>`;
  },
});
