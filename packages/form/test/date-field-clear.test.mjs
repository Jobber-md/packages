import assert from 'node:assert/strict';
import { mock, test } from 'node:test';

import { createElement } from 'react';
import { renderToString } from 'react-dom/server';

import * as picker from '@jobber-space/components/date-picker';
import * as dateTimePicker from '@jobber-space/components/date-time-picker';

/*
 * The kit's own pickers, open from the start, since a server renders no closed popup. The text field
 * and Clear keep the props their elements got, so the test calls the handlers React would.
 */
let input;
let clear;

// `namedExports`, which Node 24 needs; Node 26 takes it too, warning it's deprecated for `exports`.
mock.module('@jobber-space/components/date-picker', {
  namedExports: {
    ...picker,
    DatePicker: (props) => createElement(picker.DatePicker, { ...props, defaultOpen: true }),
    DatePickerInput: (props) =>
      createElement(picker.DatePickerInput, {
        ...props,
        render: (given) => {
          input = given;

          return createElement('input', given);
        },
      }),
    DatePickerClear: (props) =>
      createElement(picker.DatePickerClear, {
        ...props,
        render: (given) => {
          clear = given;

          return createElement('button', given);
        },
      }),
  },
});

mock.module('@jobber-space/components/date-time-picker', {
  namedExports: {
    ...dateTimePicker,
    DateTimePicker: (props) =>
      createElement(dateTimePicker.DateTimePicker, { ...props, defaultOpen: true }),
  },
});

const { DateField } = await import('../dist/fields/date-field.js');
const { DateTimeField } = await import('../dist/fields/date-time-field.js');
const { useField, useForm } = await import('../dist/use-form.js');

const schema = {
  '~standard': { version: 1, vendor: 'test', validate: (value) => ({ value }) },
};

/* What React hands a handler: its own event, which can always be prevented, over the browser's. */
function reactEvent(type, value) {
  const target = { value };
  let prevented = false;

  return {
    type,
    nativeEvent: new Event(type),
    target,
    currentTarget: target,
    preventDefault() {
      prevented = true;
    },
    isDefaultPrevented: () => prevented,
  };
}

for (const { name, Field } of [
  { name: 'DateField', Field: DateField },
  { name: 'DateTimeField', Field: DateTimeField },
]) {
  test(`Clear in a ${name}'s calendar takes the refused day's error away, and the form is sent`, async () => {
    const sent = [];
    let form;

    function Host() {
      form = useForm(schema, {
        defaults: { due: null },
        onSubmit: async (values) => {
          sent.push(values.due);
        },
      });

      return createElement(Field, {
        field: form.field('due'),
        label: 'Due',
        locale: 'en-US',
        min: '2026-01-01',
      });
    }

    function Errors() {
      return useField(form.field('due')).errors.join('|');
    }

    renderToString(createElement(Host));

    input.onBlur(reactEvent('focusout', '05/05/2020'));
    assert.equal(renderToString(createElement(Errors)), 'Choose 01/01/2026 or later.');
    assert.equal(await form.submitForm(), false);

    clear.onClick(reactEvent('click'));
    assert.equal(renderToString(createElement(Errors)), '');
    assert.equal(await form.submitForm(), true);
    assert.deepEqual(sent, [null]);
  });
}
