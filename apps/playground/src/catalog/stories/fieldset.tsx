import { Field, FieldLabel } from '@jobber-space/components/field';
import { FieldLegend, FieldSet } from '@jobber-space/components/fieldset';
import { Input } from '@jobber-space/components/input';

import { attributes, boolean, text } from '../controls';
import { defineStory } from '../story';

const controls = {
  legend: text('Operator'),
  disabled: boolean(),
};

export const fieldsetStory = defineStory({
  slug: 'fieldset',
  name: 'FieldSet',
  category: 'inputs',
  about: 'Fields under one title: a native fieldset, named by its legend and disabled as one',
  module: '@jobber-space/components/fieldset',
  imports: 'FieldLegend, FieldSet',
  controls,
  matrix: ['disabled'],
  render: ({ legend, disabled }) => (
    <FieldSet disabled={disabled} className="w-72">
      <FieldLegend>{legend}</FieldLegend>
      <Field>
        <FieldLabel>Full name</FieldLabel>
        <Input defaultValue="Ana Rusu" />
      </Field>
      <Field>
        <FieldLabel>Work email</FieldLabel>
        <Input type="email" defaultValue="ana@example.com" />
      </Field>
    </FieldSet>
  ),
  code: (values) =>
    `<FieldSet${attributes(controls, values, ['disabled'])}>\n  <FieldLegend>${values.legend}</FieldLegend>\n  <Field>\n    <FieldLabel>Full name</FieldLabel>\n    <Input />\n  </Field>\n  <Field>\n    <FieldLabel>Work email</FieldLabel>\n    <Input type="email" />\n  </Field>\n</FieldSet>`,
});
