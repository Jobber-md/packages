import { boolean, options, text } from '../controls';
import { SelectFieldDemo } from '../demos/select-field-demo';
import { defineStory } from '../story';

const controls = {
  value: options(['id', 'number', 'boolean']),
  multiple: boolean(),
  emptyLabel: boolean(true),
  start: options(['filled', 'empty']),
  placeholder: text(''),
  loading: boolean(),
  disabled: boolean(),
  details: boolean(),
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
    "A select of a form from @jobber-space/form: one value or, with multiple, a list; ids, numbers or yes and no, typed by the form's path; a skeleton while its options load",
  module: '@jobber-space/form/fields/select-field',
  imports: 'SelectField',
  controls,
  // The form's defaults are read once: another kind of value or start is another form.
  render: ({ value, multiple, start, ...props }) => (
    <SelectFieldDemo
      key={`${value}-${multiple}-${start}`}
      kind={value}
      multiple={multiple}
      empty={start === 'empty'}
      {...props}
    />
  ),
  code: ({ value, multiple, emptyLabel, placeholder, loading, disabled, details }) => {
    const example = examples[value];
    const name = details
      ? `detailed${example.options[0]?.toUpperCase()}${example.options.slice(1)}`
      : example.options;
    const options = loading ? `${name}.data` : name;

    const attributes = [
      multiple ? 'multiple' : '',
      `field={form.field('${multiple ? example.paths : example.path}')}`,
      `label="${multiple ? example.labels : example.label}"`,
      `options={${options}}`,
      !multiple && emptyLabel ? `emptyLabel="${example.empty}"` : '',
      placeholder ? `placeholder="${placeholder}"` : '',
      disabled ? 'disabled' : '',
    ].filter(Boolean);

    return `<SelectField ${attributes.join(' ')} />`;
  },
});
