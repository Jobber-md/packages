import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
} from '@jobber-space/components/combobox';
import { Field, FieldLabel } from '@jobber-space/components/field';
import { themeVariants } from '@jobber-space/components/variants';

import { attributes, boolean, given, look } from '../controls';
import { defineStory } from '../story';

const controls = {
  size: look(themeVariants['combobox-input'].size),
  multiple: boolean(),
  clear: boolean(true),
  disabled: boolean(),
  invalid: boolean(),
};

const skills = [
  { value: 'greeting', label: 'Greeting' },
  { value: 'listening', label: 'Active listening' },
  { value: 'objections', label: 'Handling objections' },
  { value: 'hold', label: 'Hold etiquette' },
  { value: 'closing', label: 'Closing the call' },
  { value: 'crm', label: 'CRM notes' },
];

type Skill = (typeof skills)[number];

function list() {
  return (
    <ComboboxContent>
      <ComboboxEmpty>No skill found</ComboboxEmpty>
      {/* Each of the list's items now: the root's `items`, filtered by what is typed. */}
      <ComboboxList>
        {(skill: Skill) => (
          <ComboboxItem key={skill.value} value={skill.value} label={skill.label}>
            {skill.label}
          </ComboboxItem>
        )}
      </ComboboxList>
    </ComboboxContent>
  );
}

export const comboboxStory = defineStory({
  slug: 'combobox',
  name: 'Combobox',
  category: 'inputs',
  about: 'A choice typed to filter a list: one value, or several as chips',
  module: '@jobber-space/components/combobox',
  imports:
    'Combobox, ComboboxChip, ComboboxChips, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList, ComboboxValue',
  controls,
  render: ({ size, multiple, clear, disabled, invalid }) => (
    <Field invalid={invalid} className="w-72">
      <FieldLabel>Skills</FieldLabel>
      {multiple ? (
        <Combobox multiple items={skills} defaultValue={['greeting', 'hold']} disabled={disabled}>
          <ComboboxChips size={given(size)}>
            <ComboboxValue>
              {(state) =>
                (state.value as string[]).map((id, index) => (
                  <ComboboxChip
                    key={id}
                    value={id}
                    removeLabel={`Remove ${state.labels[index] ?? ''}`}
                  >
                    {state.labels[index]}
                  </ComboboxChip>
                ))
              }
            </ComboboxValue>
            <ComboboxInput placeholder="Add a skill" showClear={clear} clearLabel="Clear skills" />
          </ComboboxChips>
          {list()}
        </Combobox>
      ) : (
        <Combobox items={skills} defaultValue="listening" disabled={disabled}>
          <ComboboxInput
            size={given(size)}
            placeholder="Search skills"
            showClear={clear}
            clearLabel="Clear skill"
            triggerLabel="Show skills"
          />
          {list()}
        </Combobox>
      )}
    </Field>
  ),
  code: (values) => {
    const items =
      '  <ComboboxContent>\n    <ComboboxEmpty>No skill found</ComboboxEmpty>\n    <ComboboxList>\n      {(skill: Skill) => (\n        <ComboboxItem key={skill.value} value={skill.value} label={skill.label}>\n          {skill.label}\n        </ComboboxItem>\n      )}\n    </ComboboxList>\n  </ComboboxContent>\n</Combobox>';

    const disabled = attributes(controls, values, ['disabled']);
    const size = attributes(controls, values, ['size']);

    if (values.multiple) {
      return `<Combobox multiple items={skills} value={ids} onValueChange={setIds}${disabled}>\n  <ComboboxChips${size}>\n    <ComboboxValue>\n      {(state) => state.value.map((id, index) => (\n        <ComboboxChip key={id} value={id} removeLabel={…}>\n          {state.labels[index]}\n        </ComboboxChip>\n      ))}\n    </ComboboxValue>\n    <ComboboxInput placeholder="Add a skill"${values.clear ? ' showClear clearLabel="Clear skills"' : ''} />\n  </ComboboxChips>\n${items}`;
    }

    return `<Combobox items={skills} value={id} onValueChange={setId}${disabled}>\n  <ComboboxInput${size} placeholder="Search skills"${values.clear ? ' showClear clearLabel="Clear skill"' : ''} triggerLabel="Show skills" />\n${items}`;
  },
});
