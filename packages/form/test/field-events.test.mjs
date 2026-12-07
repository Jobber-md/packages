import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createElement } from 'react';
import { renderToString } from 'react-dom/server';

import { useFieldRoot } from '../dist/field-root.js';
import { useField, useForm } from '../dist/use-form.js';

const schema = {
  '~standard': { version: 1, vendor: 'test', validate: (value) => ({ value }) },
};

const defaults = { flow: 'sales', language: 'ro', hours: { start: '09:00', end: '18:00' } };

function makeForm(options) {
  let form;

  function Host() {
    form = useForm(schema, { defaults, ...options });

    return null;
  }

  renderToString(createElement(Host));

  return form;
}

/** A field's binding as it renders now, without its handlers. */
function bindingOf(form, path) {
  let binding;

  function Field() {
    binding = useField(form.field(path));

    return null;
  }

  renderToString(createElement(Field));

  return binding;
}

/** The person's change, as a field makes it. */
const change = (form, path, value) => bindingOf(form, path).onValueChange(value);

test("onFieldChange runs on the person's change, not on setValue or reset", () => {
  const calls = [];
  const form = makeForm({
    onFieldChange: {
      flow: (flow, actions) => {
        calls.push(flow);
        actions.setValue('language', null);
      },
    },
  });

  change(form, 'flow', 'support');
  assert.deepEqual(calls, ['support']);
  assert.equal(form.getValues().language, null);

  form.setValue('flow', 'sales');
  form.reset();
  assert.deepEqual(calls, ['support']);
  assert.equal(form.getValues().language, 'ro');
});

test('a listener runs for the path the field writes, not for its group', () => {
  const calls = [];
  const form = makeForm({ onFieldChange: { hours: (hours) => calls.push(hours) } });

  change(form, 'hours.start', '08:00');
  assert.deepEqual(calls, []);

  change(form, 'hours', { start: '10:00', end: '16:00' });
  assert.deepEqual(calls, [{ start: '10:00', end: '16:00' }]);
});

test('a field is touched once left, a group once one of its own is, and reset forgets it', () => {
  const form = makeForm();

  assert.equal(bindingOf(form, 'language').touched, false);

  bindingOf(form, 'language').onBlur();
  bindingOf(form, 'hours.end').onBlur();

  assert.equal(bindingOf(form, 'language').touched, true);
  assert.equal(bindingOf(form, 'hours').touched, true);
  assert.equal(bindingOf(form, 'hours.start').touched, false);

  form.reset();
  assert.equal(bindingOf(form, 'language').touched, false);
});

test('a field is dirty while its value differs from the starting point', () => {
  const form = makeForm();

  change(form, 'hours.start', '08:00');
  assert.equal(bindingOf(form, 'hours.start').dirty, true);
  assert.equal(bindingOf(form, 'hours').dirty, true);
  assert.equal(bindingOf(form, 'hours.end').dirty, false);

  // Back to what it was: not dirty, though changed twice.
  change(form, 'hours.start', '09:00');
  assert.equal(bindingOf(form, 'hours').dirty, false);

  // A reset to new values is the new starting point.
  form.reset({ ...defaults, language: 'en' });
  assert.equal(bindingOf(form, 'language').dirty, false);
});

test("a field's root counts a blur only once focus has left the whole field", async () => {
  const blurs = [];
  let root;

  function Root() {
    root = useFieldRoot({ touched: true, dirty: false, onBlur: () => blurs.push('left') });

    return null;
  }

  renderToString(createElement(Root));
  assert.equal(root['data-touched'], '');
  assert.equal(root['data-dirty'], undefined);

  // From the trigger to the field's own popup: a blur, then a focus in the same task.
  root.onBlur();
  root.onFocus();
  await new Promise((resolve) => setTimeout(resolve));
  assert.deepEqual(blurs, []);

  root.onBlur();
  await new Promise((resolve) => setTimeout(resolve));
  assert.deepEqual(blurs, ['left']);
});
