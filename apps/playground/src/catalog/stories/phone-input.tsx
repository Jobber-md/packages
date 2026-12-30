import { themeVariants } from '@jobber-space/components/variants';

import { boolean, given, look, options } from '../controls';
import { PhoneInputDemo } from '../demos/phone-input-demo';
import { defineStory } from '../story';

const controls = {
  size: look(themeVariants['phone-input'].size),
  defaultCountry: options(['MD', 'US', 'DE', 'none']),
  suggested: boolean(true),
  limited: boolean(false),
  disabled: boolean(false),
};

export const phoneInputStory = defineStory({
  slug: 'phone-input',
  name: 'PhoneInput',
  category: 'inputs',
  about:
    'A phone number with its country: grouped as the country writes it, kept as E.164, read off a pasted +…',
  module: '@jobber-space/components/phone-input',
  imports: 'PhoneInput',
  controls,
  render: ({ size, defaultCountry, suggested, limited, disabled }) => (
    <PhoneInputDemo
      size={given(size)}
      defaultCountry={defaultCountry}
      suggested={suggested}
      limited={limited}
      disabled={disabled}
    />
  ),
  code: (values) => {
    const props = [
      'value={phone}',
      'onValueChange={setPhone}',
      'onInvalidChange={setInvalid}',
      values.size === 'default' ? '' : `size="${values.size}"`,
      values.defaultCountry === 'none' ? '' : `defaultCountry="${values.defaultCountry}"`,
      values.suggested ? "suggested={['RO', 'UA', 'DE']}" : '',
      values.limited ? "countries={['MD', 'RO', 'UA', 'DE', 'FR', 'US']}" : '',
      values.disabled ? 'disabled' : '',
    ]
      .filter(Boolean)
      .join('\n    ');

    return `<Field invalid={invalid}${values.disabled ? ' disabled' : ''}>\n  <FieldLabel>Phone</FieldLabel>\n  <PhoneInput\n    ${props}\n  />\n  {invalid ? <FieldError match>No number like this in its country.</FieldError> : null}\n</Field>`;
  },
});
