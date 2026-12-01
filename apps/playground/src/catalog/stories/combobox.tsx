import {
  Combobox,
  ComboboxChip,
  ComboboxChipRemove,
  ComboboxChips,
  ComboboxClear,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxInputGroup,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxList,
  ComboboxTrigger,
  ComboboxValue,
} from '@jobber-space/components/combobox';
import { Field, FieldLabel } from '@jobber-space/components/field';

import { attributes, boolean } from '../controls';
import { defineStory } from '../story';

const controls = {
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

function list() {
  return (
    <ComboboxContent>
      <ComboboxEmpty>No skill found</ComboboxEmpty>
      <ComboboxList>
        {skills.map((skill) => (
          <ComboboxItem key={skill.value} value={skill.value} label={skill.label}>
            <ComboboxItemIndicator />
            {skill.label}
          </ComboboxItem>
        ))}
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
    'Combobox, ComboboxClear, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxInputGroup, ComboboxItem, ComboboxItemIndicator, ComboboxList, ComboboxTrigger',
  controls,
  matrix: ['multiple'],
  render: ({ multiple, clear, disabled, invalid }) => (
    <Field invalid={invalid} className="w-72">
      <FieldLabel>Skills</FieldLabel>
      {multiple ? (
        <Combobox multiple items={skills} defaultValue={['greeting', 'hold']} disabled={disabled}>
          <ComboboxChips>
            <ComboboxValue>
              {(state) =>
                (state.value as string[]).map((id, index) => (
                  <ComboboxChip key={id} value={id}>
                    {state.labels[index]}
                    <ComboboxChipRemove aria-label={`Remove ${state.labels[index] ?? ''}`} />
                  </ComboboxChip>
                ))
              }
            </ComboboxValue>
            <ComboboxInput placeholder="Add a skill" />
            {clear && <ComboboxClear aria-label="Clear skills" />}
          </ComboboxChips>
          {list()}
        </Combobox>
      ) : (
        <Combobox items={skills} defaultValue="listening" disabled={disabled}>
          <ComboboxInputGroup>
            <ComboboxInput placeholder="Search skills" />
            {clear && <ComboboxClear aria-label="Clear skill" />}
            <ComboboxTrigger aria-label="Show skills" />
          </ComboboxInputGroup>
          {list()}
        </Combobox>
      )}
    </Field>
  ),
  code: (values) => {
    const items =
      '  <ComboboxContent>\n    <ComboboxEmpty>No skill found</ComboboxEmpty>\n    <ComboboxList>\n      {skills.map((skill) => (\n        <ComboboxItem key={skill.value} value={skill.value} label={skill.label}>\n          <ComboboxItemIndicator />\n          {skill.label}\n        </ComboboxItem>\n      ))}\n    </ComboboxList>\n  </ComboboxContent>\n</Combobox>';

    const disabled = attributes(controls, values, ['disabled']);

    if (values.multiple) {
      return `<Combobox multiple items={skills} value={ids} onValueChange={setIds}${disabled}>\n  <ComboboxChips>\n    <ComboboxValue>\n      {(state) => state.value.map((id, index) => (\n        <ComboboxChip key={id} value={id}>\n          {state.labels[index]}\n          <ComboboxChipRemove aria-label={…} />\n        </ComboboxChip>\n      ))}\n    </ComboboxValue>\n    <ComboboxInput placeholder="Add a skill" />${values.clear ? '\n    <ComboboxClear aria-label="Clear skills" />' : ''}\n  </ComboboxChips>\n${items}`;
    }

    return `<Combobox items={skills} value={id} onValueChange={setId}${disabled}>\n  <ComboboxInputGroup>\n    <ComboboxInput placeholder="Search skills" />${values.clear ? '\n    <ComboboxClear aria-label="Clear skill" />' : ''}\n    <ComboboxTrigger aria-label="Show skills" />\n  </ComboboxInputGroup>\n${items}`;
  },
});
