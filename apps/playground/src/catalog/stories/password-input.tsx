import { Field, FieldDescription, FieldLabel } from '@jobber-space/components/field';
import {
  PasswordInput,
  PasswordInputCapsLock,
  PasswordInputControl,
  PasswordInputToggle,
} from '@jobber-space/components/password-input';
import { passwordInputStyles } from '@jobber-space/components/password-input/styles';

import { attributes, boolean, options, variantsOf } from '../controls';
import { defineStory } from '../story';

const controls = {
  ...variantsOf(passwordInputStyles, ['size']),
  autoComplete: options(['current-password', 'new-password']),
  capsLock: boolean(true),
  disabled: boolean(),
  invalid: boolean(),
};

export const passwordInputStory = defineStory({
  slug: 'password-input',
  name: 'PasswordInput',
  category: 'inputs',
  about: 'A password with a toggle that shows it, and a warning while Caps Lock is on',
  module: '@jobber-space/components/password-input',
  imports: 'PasswordInput, PasswordInputCapsLock, PasswordInputControl, PasswordInputToggle',
  controls,
  render: ({ size, autoComplete, capsLock, disabled, invalid }) => {
    const setting = autoComplete === 'new-password';

    return (
      <Field invalid={invalid} disabled={disabled} className="w-72">
        <FieldLabel>{setting ? 'New password' : 'Password'}</FieldLabel>
        <PasswordInput
          size={size}
          autoComplete={autoComplete}
          defaultValue="hotline-2026"
          disabled={disabled}
        >
          {setting ? (
            <>
              <PasswordInputControl placeholder="At least 10 characters" />
              <PasswordInputToggle />
            </>
          ) : undefined}
        </PasswordInput>
        {capsLock && <PasswordInputCapsLock />}
        {setting && <FieldDescription>Use 10 characters or more.</FieldDescription>}
      </Field>
    );
  },
  code: (values) =>
    `<Field${attributes(controls, values, ['disabled', 'invalid'])}>\n  <FieldLabel>${values.autoComplete === 'new-password' ? 'New password' : 'Password'}</FieldLabel>\n  <PasswordInput value={password} onValueChange={setPassword}${attributes(controls, values, ['size', 'autoComplete', 'disabled'])}${values.autoComplete === 'new-password' ? '>\n    <PasswordInputControl placeholder="At least 10 characters" />\n    <PasswordInputToggle />\n  </PasswordInput>' : ' />'}${values.capsLock ? '\n  <PasswordInputCapsLock />' : ''}\n</Field>`,
});
