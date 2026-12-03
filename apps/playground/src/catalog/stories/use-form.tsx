import { boolean, options } from '../controls';
import { UseFormDemo } from '../demos/use-form-demo';
import { defineStory } from '../story';

const controls = {
  start: options(['empty', 'filled']),
  refuse: boolean(),
};

export const useFormStory = defineStory({
  slug: 'use-form',
  name: 'useForm',
  category: 'inputs',
  about:
    'A form on its schema, with fields of @jobber-space/form: checked on submit, the first wrong field takes the focus',
  module: '@jobber-space/form/use-form',
  imports: 'useForm, useFormStore',
  controls,
  // The defaults are read once: another start is another form.
  render: ({ start, refuse }) => <UseFormDemo key={start} start={start} refuse={refuse} />,
  code: () =>
    `<Form {...form.props}>\n  <TextField field={form.field('name')} label="Full name" required />\n  <TextField field={form.field('email')} label="Work email" type="email" required />\n  <PasswordField field={form.field('password')} label="Password" required />\n  <SelectField field={form.field('role')} label="Role" options={roles} />\n  <NumberField field={form.field('places')} label="Places" min={1} required />\n  <Button {...form.submit} disabled={pending}>Create account</Button>\n</Form>`,
});
