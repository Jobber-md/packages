import assert from 'node:assert/strict';
import { mock, test } from 'node:test';

import { createElement } from 'react';
import { renderToString } from 'react-dom/server';

/*
 * The NumberInput a NumberField renders, standing in for ui-sdk's, which needs a page: it
 * keeps the props the field gives it, so the test types and erases as the person would.
 */
let input;
const part = () => null;

// `namedExports`, which Node 24 needs; Node 26 takes it too, warning it's deprecated for `exports`.
mock.module('@jobber-space/components/number-input', {
  namedExports: {
    NumberInput: (props) => {
      input = props;

      return null;
    },
    NumberInputControl: part,
    NumberInputDecrement: part,
    NumberInputGroup: part,
    NumberInputIncrement: part,
  },
});

const { NumberField } = await import('../dist/fields/number-field.js');
const { useField, useForm } = await import('../dist/use-form.js');

const schema = {
  '~standard': { version: 1, vendor: 'test', validate: (value) => ({ value }) },
};

/** A form with a seats field over `number`; `render()` renders the field again, as a change does. */
function makeForm(options = {}) {
  let form;
  const sent = [];

  function Host() {
    form = useForm(schema, {
      defaults: { seats: 5 },
      onSubmit: async (values) => {
        sent.push(values.seats);
      },
    });

    return null;
  }

  renderToString(createElement(Host));

  const render = () =>
    renderToString(
      createElement(NumberField, {
        field: form.field('seats'),
        label: 'Seats',
        empty: 'keep',
        ...options,
      }),
    );

  render();

  return { form, sent, render };
}

function errorsOf(form) {
  function Field() {
    return useField(form.field('seats')).errors.join('|');
  }

  return renderToString(createElement(Field));
}

test('a number erased over a path of `number` is an error, and Enter sends nothing', async () => {
  const { form, sent, render } = makeForm();

  input.onValueChange(null);
  render();

  // The input shows what the person left, empty, while the form keeps the last number.
  assert.equal(input.value, null);
  assert.equal(form.getValues().seats, 5);
  assert.equal(errorsOf(form), 'Enter a number.');

  // Enter: the input commits its empty text, and the form submits.
  input.onValueChange(null);
  assert.equal(await form.submitForm(), false);
  assert.deepEqual(sent, []);

  // A number typed takes the place of the error.
  input.onValueChange(7);
  render();
  assert.equal(input.value, 7);
  assert.equal(errorsOf(form), '');
  assert.equal(await form.submitForm(), true);
  assert.deepEqual(sent, [7]);
});

test("the error's text is the field's prop, and a reset shows the number again", () => {
  const { form, render } = makeForm({ requiredText: 'Say how many seats.' });

  input.onValueChange(null);
  assert.equal(errorsOf(form), 'Say how many seats.');

  form.reset();
  render();
  assert.equal(input.value, 5);
  assert.equal(errorsOf(form), '');
});
