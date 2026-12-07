import assert from 'node:assert/strict';
import { mock, test } from 'node:test';

import { createElement } from 'react';
import { renderToString } from 'react-dom/server';

/*
 * The Combobox a ComboboxField renders, standing in for ui-sdk's, which needs a page to type
 * into: it keeps the props the field gives the root and its items, and renders the list.
 */
let root;
let items = [];
let statusText;
let empty;
const part = () => null;
const through = ({ children }) => children;

mock.module('@jobber-space/components/combobox', {
  namedExports: {
    Combobox: (props) => {
      root = props;
      items = [];
      statusText = undefined;

      return props.children;
    },
    ComboboxChip: part,
    ComboboxChips: part,
    ComboboxContent: through,
    ComboboxEmpty: ({ children }) => {
      empty = children;

      return null;
    },
    ComboboxInput: part,
    ComboboxItem: (props) => {
      items.push(props);

      return null;
    },
    ComboboxList: through,
    ComboboxStatus: ({ children }) => {
      statusText = children;

      return null;
    },
    ComboboxValue: part,
  },
});

const { ComboboxField } = await import('../dist/fields/combobox-field.js');
const { useField, useForm } = await import('../dist/use-form.js');

const schema = {
  '~standard': { version: 1, vendor: 'test', validate: (value) => ({ value }) },
};

const codes = [
  { value: 373, label: 'Moldova', keywords: ['MD'], description: '+373' },
  { value: 40, label: 'Romania', disabled: true },
];

/** A form with one combobox; `value()` reads what the form keeps. */
function makeForm(defaults, props) {
  let form;

  function Host() {
    form = useForm(schema, { defaults, onSubmit: async () => undefined });

    return createElement(ComboboxField, { field: form.field('value'), label: 'Code', ...props });
  }

  renderToString(createElement(Host));

  function value() {
    let kept;

    function Read() {
      kept = useField(form.field('value')).value;

      return null;
    }

    renderToString(createElement(Read));

    return kept;
  }

  return { value };
}

test('a combobox over numbers writes the number chosen, and null once cleared', () => {
  const { value } = makeForm({ value: null }, { options: codes });

  root.onValueChange(373);
  assert.equal(value(), 373);

  root.onValueChange(null);
  assert.equal(value(), null);
});

test('a multiple combobox reads unset as none and writes its own list', () => {
  const { value } = makeForm({ value: undefined }, { multiple: true, options: codes });

  assert.deepEqual(root.value, []);

  const chosen = [40, 373];
  root.onValueChange(chosen);
  assert.deepEqual(value(), [40, 373]);
  assert.notEqual(value(), chosen);
});

test("a filter function reads the field's options, whole", () => {
  const seen = [];

  makeForm(
    { value: null },
    {
      options: codes,
      filter: (option, query) => {
        seen.push(option);

        return option.keywords?.includes(query) ?? false;
      },
    },
  );

  assert.equal(root.filter({ value: 373, label: 'Moldova' }, 'MD'), true);
  assert.equal(root.filter({ value: 40, label: 'Romania' }, 'MD'), false);
  assert.deepEqual(seen, codes);
});

test('a named filter, or none, goes to the root as it is', () => {
  makeForm({ value: null }, { options: codes, filter: false });
  assert.equal(root.filter, false);

  makeForm({ value: null }, { options: codes, filter: 'startsWith' });
  assert.equal(root.filter, 'startsWith');

  makeForm({ value: null }, { options: codes });
  assert.equal('filter' in root, false);
});

test('while options a server searches load, the root says so and the list shows it', () => {
  const queries = [];

  makeForm(
    { value: null },
    { options: codes, loading: true, onQueryChange: (query) => queries.push(query) },
  );

  assert.equal(root.status, 'loading');
  assert.equal(statusText, 'Loading…');

  root.onQueryChange('mol');
  assert.deepEqual(queries, ['mol']);

  makeForm({ value: null }, { options: codes });
  assert.equal(root.status, 'idle');
  assert.equal(statusText, undefined);
});

test("an option's description, keywords and disabled flag reach the list", () => {
  makeForm({ value: null }, { options: codes });

  assert.deepEqual(
    items.map(({ value, label, description, disabled }) => ({
      value,
      label,
      description,
      disabled,
    })),
    [
      { value: 373, label: 'Moldova', description: '+373', disabled: undefined },
      { value: 40, label: 'Romania', description: undefined, disabled: true },
    ],
  );
  assert.deepEqual(root.items, [
    { value: 373, label: 'Moldova', keywords: ['MD'] },
    { value: 40, label: 'Romania', disabled: true },
  ]);
});

test('"No results." only when the search found nothing and nothing is loading', () => {
  makeForm({ value: null }, { options: codes, emptyText: 'No codes.' });

  assert.equal(empty({ empty: false, loading: false }), null);
  assert.equal(empty({ empty: true, loading: false }), 'No codes.');
  assert.equal(empty({ empty: true, loading: true }), null);
});
