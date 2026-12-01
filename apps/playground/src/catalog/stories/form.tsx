import { Button } from '@jobber-space/components/button';
import { Field, FieldDescription, FieldError, FieldLabel } from '@jobber-space/components/field';
import { Form } from '@jobber-space/components/form';
import { Input } from '@jobber-space/components/input';

import { boolean, text } from '../controls';
import { defineStory } from '../story';

const controls = {
  errors: boolean(),
  submit: text('Send the invitation'),
};

export const formStory = defineStory({
  slug: 'form',
  name: 'Form',
  category: 'inputs',
  about: 'The form element of our forms: the schema validates, not the browser',
  module: '@jobber-space/components/form',
  imports: 'Form',
  controls,
  matrix: ['errors'],
  render: ({ errors, submit }) => (
    <Form className="w-80" onSubmit={() => undefined}>
      <Field invalid={errors}>
        <FieldLabel>Full name</FieldLabel>
        <Input defaultValue={errors ? '' : 'Ana Rusu'} />
        {errors && <FieldError match>Enter a name.</FieldError>}
      </Field>
      <Field invalid={errors}>
        <FieldLabel>Work email</FieldLabel>
        <Input type="email" defaultValue={errors ? 'ana@' : 'ana@example.com'} />
        <FieldDescription>We send the invitation here.</FieldDescription>
        {errors && <FieldError match>Enter a full email address.</FieldError>}
      </Field>
      <Button type="submit" className="self-start">
        {submit}
      </Button>
    </Form>
  ),
  code: (values) =>
    `<Form onSubmit={form.handleSubmit}>\n  <Field${values.errors ? ' invalid' : ''}>\n    <FieldLabel>Full name</FieldLabel>\n    <Input />${values.errors ? '\n    <FieldError match>Enter a name.</FieldError>' : ''}\n  </Field>\n  <Field${values.errors ? ' invalid' : ''}>\n    <FieldLabel>Work email</FieldLabel>\n    <Input type="email" />\n    <FieldDescription>We send the invitation here.</FieldDescription>${values.errors ? '\n    <FieldError match>Enter a full email address.</FieldError>' : ''}\n  </Field>\n  <Button type="submit">${values.submit}</Button>\n</Form>`,
});
