import { FormFieldsDemo } from '../demos/form-fields-demo';
import { defineStory } from '../story';

export const formFieldsStory = defineStory({
  slug: 'form-fields',
  name: 'Form fields',
  category: 'inputs',
  about:
    'The fields of @jobber-space/form for useForm: a choice from a list, optional values, dates, a phone, a switch, a box, a group under one path',
  module: '@jobber-space/form/fields/combobox-field',
  imports: 'ComboboxField',
  controls: {},
  render: () => <FormFieldsDemo />,
  code: () =>
    `<ComboboxField field={form.field('lead')} label="Lead" options={people} placeholder="Search people" />\n<ComboboxField multiple field={form.field('skills')} label="Skills" options={skills} />\n<TextareaField field={form.field('notes')} label="Notes" empty={null} />\n<NumberField field={form.field('callers')} label="Callers" min={1} empty="keep" required />\n<DateField field={subField(form.field('period'), 'from')} label="First day" locale={locale} required />\n<DateTimeField field={form.field('firstCall')} label="First call" locale={locale} defaultTime="09:00" />\n<PhoneField field={form.field('phone')} label="Call-back number" defaultCountry="MD" required />\n<SwitchField field={form.field('notify')} label="Notify the team" description="…" />\n<CheckboxField field={form.field('consent')} label="Record the calls" description="…" />`,
});
