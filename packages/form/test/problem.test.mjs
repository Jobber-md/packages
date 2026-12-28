import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createElement } from 'react';
import { renderToString } from 'react-dom/server';

import { useField, useForm, useFormStore } from '../dist/use-form.js';

/** A Standard Schema that wants a name, and takes any code. */
const schema = {
  '~standard': {
    version: 1,
    vendor: 'test',
    validate: (value) =>
      value.name ? { value } : { issues: [{ path: ['name'], message: 'Enter a name.' }] },
  },
};

const defaults = { name: 'Ana', code: 'SPRING' };

/** A form of useForm, made by a render as an app makes it. */
function makeForm(options) {
  let form;

  function Host() {
    form = useForm(schema, { defaults, onSubmit: async () => undefined, ...options });

    return null;
  }

  renderToString(createElement(Host));

  return form;
}

/** What `useFormStore` gives a part of the form that renders now. */
function read(form, select) {
  let selected;

  function Part() {
    selected = useFormStore(form, select);

    return null;
  }

  renderToString(createElement(Part));

  return selected;
}

const problemOf = (form) => read(form, (state) => state.problem);
const validOf = (form) => read(form, (state) => state.valid);

/** A field's binding as it renders now. */
function bindingOf(form, path) {
  let binding;

  function Field() {
    binding = useField(form.field(path));

    return null;
  }

  renderToString(createElement(Field));

  return binding;
}

const errorsOf = (form, path) => bindingOf(form, path).errors;

const closed = { ok: false, error: { code: 'signup.closed', detail: 'Sign-up is closed.' } };

const taken = {
  ok: false,
  error: { code: 'validation', detail: 'Check the fields', fields: { name: ['Taken'] } },
};

test('problem is the refusal as the result gave it, and stays while the person types', async () => {
  const form = makeForm({ onSubmit: async () => closed });

  assert.equal(problemOf(form), null);

  await form.submitForm();
  assert.equal(problemOf(form), closed.error);
  // No change of a value takes it away, so it doesn't make the values invalid.
  assert.equal(validOf(form), true);

  bindingOf(form, 'name').onValueChange('Ion');
  assert.equal(problemOf(form), closed.error);
});

test('problem is null when every refused field is on the screen, as onError stays quiet', async () => {
  const form = makeForm({ onSubmit: async () => taken });

  await form.submitForm();
  assert.equal(problemOf(form), taken.error);

  // What the field's own effect does once it is mounted.
  form.field('name').core.show('name');
  await form.submitForm();
  assert.equal(problemOf(form), null);
  assert.deepEqual(errorsOf(form, 'name'), ['Taken']);
});

test('the next submit takes the problem away as it starts, one the schema stops too', async () => {
  let answer;
  let outcome = Promise.resolve(closed);
  const form = makeForm({ onSubmit: () => outcome });

  await form.submitForm();
  outcome = new Promise((resolve) => {
    answer = resolve;
  });

  const sent = form.submitForm();

  assert.equal(problemOf(form), null);
  answer(closed);
  await sent;
  assert.equal(problemOf(form), closed.error);

  form.setValue('name', '');
  await form.submitForm();
  assert.equal(problemOf(form), null);
});

test('a reset and a saved take the problem away', async () => {
  const form = makeForm({ onSubmit: async () => closed });

  await form.submitForm();
  form.reset();
  assert.equal(problemOf(form), null);

  let saving;
  const page = makeForm({
    onSubmit: async (_values, actions) => {
      saving = actions;

      return closed;
    },
  });

  await page.submitForm();
  assert.equal(problemOf(page), closed.error);
  saving.saved(defaults);
  assert.equal(problemOf(page), null);
});

test('refuse shows its text at once, until the value changes', () => {
  const form = makeForm();

  form.refuse('code', 'This code has ended.');
  assert.deepEqual(errorsOf(form, 'code'), ['This code has ended.']);
  assert.deepEqual(errorsOf(form, 'name'), []);
  assert.equal(validOf(form), false);

  form.refuse('code', 'No such code.');
  assert.deepEqual(errorsOf(form, 'code'), ['No such code.']);

  bindingOf(form, 'name').onValueChange('Ion');
  assert.deepEqual(errorsOf(form, 'code'), ['No such code.']);

  bindingOf(form, 'code').onValueChange('SUMMER');
  assert.deepEqual(errorsOf(form, 'code'), []);
  assert.equal(validOf(form), true);
});

test('refuse with undefined and a reset take the text away', () => {
  const form = makeForm();

  form.refuse('code', 'No such code.');
  form.refuse('code', undefined);
  assert.deepEqual(errorsOf(form, 'code'), []);

  form.refuse('code', 'No such code.');
  form.reset();
  assert.deepEqual(errorsOf(form, 'code'), []);
});

test('refuse does not hold the submit: the server decides', async () => {
  const sent = [];
  const form = makeForm({
    onSubmit: async (values) => {
      sent.push(values);
    },
  });

  form.refuse('code', 'No such code.');
  assert.equal(await form.submitForm(), true);
  assert.deepEqual(sent, [defaults]);
  assert.deepEqual(errorsOf(form, 'code'), []);
});

test('a listener of onFieldChange may refuse the value it was called for', () => {
  const form = makeForm({
    onFieldChange: {
      code: (code, actions) =>
        actions.refuse('code', code === 'OLD' ? 'This code has ended.' : undefined),
    },
  });

  bindingOf(form, 'code').onValueChange('OLD');
  assert.deepEqual(errorsOf(form, 'code'), ['This code has ended.']);

  bindingOf(form, 'code').onValueChange('NEW');
  assert.deepEqual(errorsOf(form, 'code'), []);
});

test('refusals show from the first render, and go as any other', () => {
  const form = makeForm({ refusals: { code: 'This code has ended.', name: undefined } });

  assert.deepEqual(errorsOf(form, 'code'), ['This code has ended.']);
  assert.deepEqual(errorsOf(form, 'name'), []);

  bindingOf(form, 'code').onValueChange('SUMMER');
  assert.deepEqual(errorsOf(form, 'code'), []);
});
