import { boolean, options } from '../controls';
import { SelectFieldDemo } from '../demos/select-field-demo';
import { defineStory } from '../story';

const controls = {
  value: options(['id', 'number', 'boolean']),
  multiple: boolean(),
};

const examples = {
  id: {
    path: 'team',
    paths: 'teams',
    label: 'Team',
    labels: 'Teams',
    options: 'teams',
    empty: 'No team',
  },
  number: {
    path: 'weekday',
    paths: 'weekdays',
    label: 'Day',
    labels: 'Days',
    options: 'weekdays',
    empty: 'Any day',
  },
  boolean: {
    path: 'paid',
    paths: 'answers',
    label: 'Invoice',
    labels: 'Invoices',
    options: 'answers',
    empty: 'Either',
  },
};

export const selectFieldStory = defineStory({
  slug: 'select-field',
  name: 'SelectField',
  category: 'inputs',
  about:
    "A select of a form from @jobber-space/form: one value or, with multiple, a list; ids, numbers or yes and no, typed by the form's path",
  module: '@jobber-space/form/fields/select-field',
  imports: 'SelectField',
  controls,
  // The form's defaults are read once: another kind of value is another form.
  render: ({ value, multiple }) => (
    <SelectFieldDemo key={`${value}-${multiple}`} kind={value} multiple={multiple} />
  ),
  code: ({ value, multiple }) => {
    const example = examples[value];

    return multiple
      ? `<SelectField multiple field={form.field('${example.paths}')} label="${example.labels}" options={${example.options}} />`
      : `<SelectField field={form.field('${example.path}')} label="${example.label}" options={${example.options}} emptyLabel="${example.empty}" />`;
  },
});
