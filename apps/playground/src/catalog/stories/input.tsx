import { Field } from '@jobber-space/components/field';
import { Input } from '@jobber-space/components/input';
import { themeVariants } from '@jobber-space/components/variants';

import { attributes, boolean, given, look, options, text } from '../controls';
import { defineStory } from '../story';

const controls = {
  type: options(['email', 'text', 'search']),
  size: look(themeVariants.input.size),
  placeholder: text('ana@example.com'),
  disabled: boolean(),
  invalid: boolean(),
};

export const inputStory = defineStory({
  slug: 'input',
  name: 'Input',
  category: 'inputs',
  about: 'A line of text: a native input, wired to the Field it is in',
  module: '@jobber-space/components/input',
  imports: 'Input',
  controls,
  render: ({ type, size, placeholder, disabled, invalid }) => (
    <Field invalid={invalid} className="w-64">
      <Input
        type={type}
        size={given(size)}
        aria-label="Email"
        placeholder={placeholder}
        disabled={disabled}
      />
    </Field>
  ),
  code: (values) => {
    const input = `<Input${attributes(controls, values, ['type', 'size'])} aria-label="Email" placeholder="${values.placeholder}"${attributes(controls, values, ['disabled'])} />`;

    return values.invalid ? `<Field invalid>\n  ${input}\n</Field>` : input;
  },
});
