import assert from 'node:assert/strict';
import { mock, test } from 'node:test';

import { Children, createElement, isValidElement } from 'react';
import { renderToString } from 'react-dom/server';

/* The key the field gives its picker: a new one is a new picker, with nothing typed in it. */
let pickerKey;

const formField = await import('../dist/form-field.js');

// `namedExports`, which Node 24 needs; Node 26 takes it too, warning it's deprecated for `exports`.
mock.module(new URL('../dist/form-field.js', import.meta.url).href, {
  namedExports: {
    ...formField,
    FormField: ({ children, ...props }) =>
      createElement(formField.FormField, props, (binding) => {
        const drawn = children(binding);

        const picker = Children.toArray(drawn.props.children)
          .filter(isValidElement)
          .find((child) => 'onErrorChange' in child.props);

        assert.ok(picker, 'the field draws its picker');
        pickerKey = picker.key;

        return drawn;
      }),
  },
});

const { DateField } = await import('../dist/fields/date-field.js');
const { useForm } = await import('../dist/use-form.js');

const schema = {
  '~standard': { version: 1, vendor: 'test', validate: (value) => ({ value }) },
};

/* The picker's key before `next` runs on a form with `due` in it, and after. */
async function keysAround(due, next) {
  let form;

  function Host() {
    form = useForm(schema, {
      defaults: { due },
      onSubmit: async (values, actions) => {
        actions.saved(values);
      },
    });

    return null;
  }

  renderToString(createElement(Host));

  const field = createElement(DateField, {
    field: form.field('due'),
    label: 'Due',
    locale: 'en-US',
  });

  renderToString(field);

  const before = pickerKey;

  await next(form);
  renderToString(field);

  return [before, pickerKey];
}

for (const { name, due } of [
  { name: 'no day', due: null },
  { name: 'a day', due: '2026-11-20' },
]) {
  test(`a form's reset that leaves ${name} as it was empties a day typed half over it`, async () => {
    const [before, after] = await keysAround(due, (form) => form.reset());

    assert.notEqual(after, before);
  });
}

test("a form's reset to another day keeps the picker, which hears of it by its value", async () => {
  const [before, after] = await keysAround(null, (form) => {
    form.setValue('due', '2026-11-20');
    form.reset();
  });

  assert.equal(after, before);
});

test('a save keeps the picker, with the focus that may be in it', async () => {
  const [before, after] = await keysAround('2026-11-20', (form) => form.submitForm());

  assert.equal(after, before);
});
