import assert from 'node:assert/strict';
import { mock, test } from 'node:test';

import { Children, createElement, isValidElement } from 'react';
import { renderToString } from 'react-dom/server';

/* The key the field gives its control: a new one is a new control, with nothing typed in it. */
let controlKey;

const formField = await import('../dist/form-field.js');

// `namedExports`, which Node 24 needs; Node 26 takes it too, warning it's deprecated for `exports`.
mock.module(new URL('../dist/form-field.js', import.meta.url).href, {
  namedExports: {
    ...formField,
    FormField: ({ children, ...props }) =>
      createElement(formField.FormField, props, (binding) => {
        const drawn = children(binding);

        const control = Children.toArray(drawn.props.children)
          .filter(isValidElement)
          .find((child) => 'onValueChange' in child.props);

        assert.ok(control, 'the field draws its control');
        controlKey = control.key;

        return drawn;
      }),
  },
});

const { DateField } = await import('../dist/fields/date-field.js');
const { PhoneField } = await import('../dist/fields/phone-field.js');
const { useForm } = await import('../dist/use-form.js');

const schema = {
  '~standard': { version: 1, vendor: 'test', validate: (value) => ({ value }) },
};

/* The control's key before `next` runs on a form with `value` in it, and after. */
async function keysAround(Field, value, next) {
  let form;

  function Host() {
    form = useForm(schema, {
      defaults: { value },
      onSubmit: async (values, actions) => {
        actions.saved(values);
      },
    });

    return null;
  }

  renderToString(createElement(Host));

  const field = createElement(Field, {
    field: form.field('value'),
    label: 'Value',
    locale: 'en-US',
  });

  renderToString(field);

  const before = controlKey;

  await next(form);
  renderToString(field);

  return [before, controlKey];
}

for (const { name, Field, none, some } of [
  { name: 'DateField', Field: DateField, none: null, some: '2026-11-20' },
  { name: 'PhoneField', Field: PhoneField, none: '', some: '+37369123456' },
]) {
  for (const [held, value] of [
    ['no value', none],
    ['a value', some],
  ]) {
    test(`a form's reset that leaves ${held} of a ${name} as it was drops what is typed over it`, async () => {
      const [before, after] = await keysAround(Field, value, (form) => form.reset());

      assert.notEqual(after, before);
    });
  }

  test(`a form's reset of a ${name} to another value keeps the control, which hears of it`, async () => {
    const [before, after] = await keysAround(Field, none, (form) => {
      form.setValue('value', some);
      form.reset();
    });

    assert.equal(after, before);
  });

  test(`a save keeps the control of a ${name}, with the focus that may be in it`, async () => {
    const [before, after] = await keysAround(Field, some, (form) => form.submitForm());

    assert.equal(after, before);
  });
}
