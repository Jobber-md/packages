import { boolean, options } from '../controls';
import { UseFormDemo } from '../demos/use-form-demo';
import { defineStory } from '../story';

const controls = {
  start: options(['empty', 'filled']),
  validate: options(['submit', 'change', 'blur']),
  refuse: boolean(),
};

export const useFormStory = defineStory({
  slug: 'use-form',
  name: 'useForm',
  category: 'inputs',
  about:
    'A form on its schema, with fields of @jobber-space/form: checked on submit, as typed or on leaving a field, the first wrong field takes the focus',
  module: '@jobber-space/form/use-form',
  imports: 'useForm, useFormStore',
  controls,
  // The defaults and `validate` are read once: another start is another form.
  render: ({ start, validate, refuse }) => (
    <UseFormDemo key={`${start}-${validate}`} start={start} validate={validate} refuse={refuse} />
  ),
  code: () =>
    `<Form {...form.props}>\n  <TextField field={form.field('name')} label="Full name" required />\n  <TextField field={form.field('email')} label="Work email" type="email" required />\n  <PasswordField field={form.field('password')} label="Password" required />\n  <SelectField field={form.field('role')} label="Role" options={roles} />\n  <NumberField field={form.field('places')} label="Places" min={1} required />\n  <Button {...form.submit} disabled={pending}>Create account</Button>\n</Form>`,
});
