import { boolean, options } from '../controls';
import { ComboboxFieldDemo } from '../demos/combobox-field-demo';
import { defineStory } from '../story';

const controls = {
  value: options(['id', 'number']),
  multiple: boolean(),
  filter: options(['contains', 'startsWith', 'function', 'server']),
  loading: boolean(),
  details: boolean(),
};

const filters = {
  contains: '',
  startsWith: ' filter="startsWith"',
  function: ' filter={everyWord}',
  server: ' filter={false} loading={search.loading} onQueryChange={search.setQuery}',
};

export const comboboxFieldStory = defineStory({
  slug: 'combobox-field',
  name: 'ComboboxField',
  category: 'inputs',
  about:
    'A choice of a form from a long list, typed to filter it, from @jobber-space/form: ids or numbers, one or several as chips; filtered here or by a server, a skeleton until its options come',
  module: '@jobber-space/form/fields/combobox-field',
  imports: 'ComboboxField',
  controls,
  // The form's defaults are read once: another kind of value is another form.
  render: ({ value, multiple, filter, loading, details }) => (
    <ComboboxFieldDemo
      key={`${value}-${multiple}`}
      kind={value}
      multiple={multiple}
      filter={filter}
      loading={loading}
      details={details}
    />
  ),
  code: ({ value, multiple, filter, loading }) => {
    const path = multiple
      ? { id: 'skills', number: 'codes' }[value]
      : { id: 'skill', number: 'code' }[value];
    const label = multiple
      ? { id: 'Skills', number: 'Calling codes' }[value]
      : { id: 'Skill', number: 'Calling code' }[value];
    const name = { id: 'skills', number: 'codes' }[value];
    const list = filter === 'server' ? 'search.results' : loading ? `${name}.data` : name;

    return `<ComboboxField${multiple ? ' multiple' : ''} field={form.field('${path}')} label="${label}" options={${list}}${filters[filter]} />`;
  },
});
