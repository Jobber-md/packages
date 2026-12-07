import assert from 'node:assert/strict';
import { mock, test } from 'node:test';

import { createElement } from 'react';
import { renderToString } from 'react-dom/server';

/*
 * The Select a SelectField renders, standing in for ui-sdk's, which needs a page to be
 * clicked: it keeps the props the field gives it, so the test chooses as the person would.
 */
let select;
let items = [];
const part = () => null;

mock.module('@jobber-space/components/select', {
  namedExports: {
    Select: (props) => {
      select = props;
      items = [];

      return props.children;
    },
    SelectContent: ({ children }) => children,
    SelectIcon: part,
    SelectItem: (props) => {
      items.push(props);

      return null;
    },
    SelectTrigger: part,
    SelectValue: part,
  },
});

const { SelectField } = await import('../dist/fields/select-field.js');
const { useField, useForm } = await import('../dist/use-form.js');

const schema = {
  '~standard': { version: 1, vendor: 'test', validate: (value) => ({ value }) },
};

const weekdays = [
  { value: 1, label: 'Monday' },
  { value: 2, label: 'Tuesday' },
];

/** A form with one select; `value()` reads what the form keeps. */
function makeForm(defaults, props) {
  let form;

  function Host() {
    form = useForm(schema, { defaults, onSubmit: async () => undefined });

    return createElement(SelectField, { field: form.field('value'), label: 'Value', ...props });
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

test('a select over numbers writes the number chosen, and null for the empty choice', () => {
  const { value } = makeForm({ value: null }, { options: weekdays, emptyLabel: 'Any day' });

  assert.equal(select.multiple, undefined);
  assert.deepEqual(
    select.items.map((item) => item.value),
    [null, 1, 2],
  );

  select.onValueChange(2);
  assert.equal(value(), 2);

  select.onValueChange(null);
  assert.equal(value(), null);
});

test('a multiple select hands `multiple` on, reads unset as none and writes its own list', () => {
  const { value } = makeForm({ value: undefined }, { multiple: true, options: weekdays });

  assert.equal(select.multiple, true);
  assert.deepEqual(select.value, []);

  const chosen = [2, 1];
  select.onValueChange(chosen);
  assert.deepEqual(value(), [2, 1]);
  assert.notEqual(value(), chosen);
});

test("an option's description and disabled flag reach its item", () => {
  makeForm(
    { value: 1 },
    {
      options: [
        { value: 1, label: 'Monday', description: 'Short day' },
        { value: 2, label: 'Tuesday', disabled: true },
      ],
    },
  );

  assert.deepEqual(
    items.map(({ value, description, disabled, children }) => ({
      value,
      description,
      disabled,
      children,
    })),
    [
      { value: 1, description: 'Short day', disabled: undefined, children: 'Monday' },
      { value: 2, description: undefined, disabled: true, children: 'Tuesday' },
    ],
  );
  // The data too, which ui-sdk's typing and the keyboard read before the list renders.
  assert.equal(select.items[1].disabled, true);
});
