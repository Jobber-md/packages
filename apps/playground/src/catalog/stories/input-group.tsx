import { CopyIcon } from 'lucide-react';

import { Field } from '@jobber-space/components/field';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@jobber-space/components/input-group';
import { themeVariants } from '@jobber-space/components/variants';

import { attributes, boolean, given, look, options } from '../controls';
import { SearchGroupDemo } from '../demos/input-group-demo';
import { defineStory } from '../story';

const controls = {
  variant: look(themeVariants['input-group'].variant),
  size: look(themeVariants['input-group'].size),
  addon: options(['search', 'unit', 'button']),
  disabled: boolean(),
  invalid: boolean(),
};

const codes = {
  search:
    '<InputGroup>\n  <InputGroupAddon>\n    <SearchIcon aria-hidden />\n  </InputGroupAddon>\n  <InputGroupInput type="search" aria-label="Search operators" placeholder="Search operators" value={query} onValueChange={setQuery} />\n  <InputGroupButton aria-label="Clear search" onClick={() => setQuery(\'\')}>\n    <XIcon aria-hidden />\n  </InputGroupButton>\n</InputGroup>',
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
  stage: ({ variant }) => (variant === 'brand' ? 'brand' : 'surface'),
  render: ({ variant, size, addon, disabled, invalid }) => (
    <Field invalid={invalid} disabled={disabled} className="w-64">
      <InputGroup variant={given(variant)} size={given(size)}>
        {addon === 'search' && <SearchGroupDemo disabled={disabled} />}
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
      `<InputGroup${attributes(controls, values, ['variant', 'size'])}>`,
    );
    const props = `${values.disabled ? ' disabled' : ''}${values.invalid ? ' invalid' : ''}`;

    if (!props) {
      return group;
    }

    return `<Field${props}>\n  ${group.replaceAll('\n', '\n  ')}\n</Field>`;
  },
});
