import { Field, FieldLabel } from '@jobber-space/components/field';
import { Textarea } from '@jobber-space/components/textarea';

import { attributes, boolean, text } from '../controls';
import { defineStory } from '../story';

const controls = {
  autoResize: boolean(true),
  placeholder: text('What the operator should do differently'),
  disabled: boolean(),
  invalid: boolean(),
};

const notes =
  'Greeted the client by name.\nMissed the hold etiquette twice.\nClosed the call with a summary.';

export const textareaStory = defineStory({
  slug: 'textarea',
  name: 'Textarea',
  category: 'inputs',
  about: 'Text of several lines that grows with what is typed, from two lines up',
  module: '@jobber-space/components/textarea',
  imports: 'Textarea',
  controls,
  matrix: ['autoResize'],
  render: ({ autoResize, placeholder, disabled, invalid }) => (
    <Field invalid={invalid} disabled={disabled} className="w-72">
      <FieldLabel>Reviewer notes</FieldLabel>
      <Textarea autoResize={autoResize} placeholder={placeholder} defaultValue={notes} />
    </Field>
  ),
  code: (values) =>
    `<Field${attributes(controls, values, ['disabled', 'invalid'])}>\n  <FieldLabel>Reviewer notes</FieldLabel>\n  <Textarea${attributes(controls, values, ['autoResize'])} placeholder="${values.placeholder}" />\n</Field>`,
});
