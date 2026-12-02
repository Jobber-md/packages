import { CopyIcon, SearchIcon, XIcon } from 'lucide-react';

import { Field } from '@jobber-space/components/field';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@jobber-space/components/input-group';
import { inputGroupStyles } from '@jobber-space/components/input-group/styles';

import { attributes, boolean, options, variantsOf } from '../controls';
import { defineStory } from '../story';

const controls = {
  ...variantsOf(inputGroupStyles, ['surface', 'size']),
  addon: options(['search', 'unit', 'button']),
  disabled: boolean(),
  invalid: boolean(),
};

const codes = {
  search:
    '<InputGroup>\n  <InputGroupAddon>\n    <SearchIcon aria-hidden />\n  </InputGroupAddon>\n  <InputGroupInput type="search" aria-label="Search operators" placeholder="Search operators" />\n  <InputGroupButton aria-label="Clear search">\n    <XIcon aria-hidden />\n  </InputGroupButton>\n</InputGroup>',
  unit: '<InputGroup>\n  <InputGroupInput inputMode="numeric" aria-label="Call length" defaultValue="12" />\n  <InputGroupAddon>min</InputGroupAddon>\n</InputGroup>',
  button:
    '<InputGroup>\n  <InputGroupInput aria-label="Invitation link" defaultValue="example.com/join/4F7K" readOnly />\n  <InputGroupButton aria-label="Copy the link">\n    <CopyIcon aria-hidden />\n  </InputGroupButton>\n</InputGroup>',
};

export const inputGroupStory = defineStory({
  slug: 'input-group',
  name: 'InputGroup',
  category: 'inputs',
  about: 'An input with something inside its frame: an icon, a unit, a button',
  module: '@jobber-space/components/input-group',
  imports: 'InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput',
  controls,
  stage: ({ surface }) => (surface === 'brand' ? 'brand' : 'surface'),
  render: ({ surface, size, addon, disabled, invalid }) => (
    <Field invalid={invalid} disabled={disabled} className="w-64">
      <InputGroup surface={surface} size={size}>
        {addon === 'search' && (
          <>
            <InputGroupAddon>
              <SearchIcon aria-hidden />
            </InputGroupAddon>
            <InputGroupInput
              type="search"
              aria-label="Search operators"
              placeholder="Search operators"
            />
            <InputGroupButton aria-label="Clear search" disabled={disabled}>
              <XIcon aria-hidden />
            </InputGroupButton>
          </>
        )}
        {addon === 'unit' && (
          <>
            <InputGroupInput inputMode="numeric" aria-label="Call length" defaultValue="12" />
            <InputGroupAddon>min</InputGroupAddon>
          </>
        )}
        {addon === 'button' && (
          <>
            <InputGroupInput
              aria-label="Invitation link"
              defaultValue="example.com/join/4F7K"
              readOnly
            />
            <InputGroupButton aria-label="Copy the link" disabled={disabled}>
              <CopyIcon aria-hidden />
            </InputGroupButton>
          </>
        )}
      </InputGroup>
    </Field>
  ),
  code: (values) => {
    const group = codes[values.addon].replace(
      '<InputGroup>',
      `<InputGroup${attributes(controls, values, ['surface', 'size'])}>`,
    );
    const props = `${values.disabled ? ' disabled' : ''}${values.invalid ? ' invalid' : ''}`;

    if (!props) {
      return group;
    }

    return `<Field${props}>\n  ${group.replaceAll('\n', '\n  ')}\n</Field>`;
  },
});
