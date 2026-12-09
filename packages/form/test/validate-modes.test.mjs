import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createElement } from 'react';
import { renderToString } from 'react-dom/server';

import { useField, useForm, useFormStore } from '../dist/use-form.js';

/** A Standard Schema of a sign-up: a name, and a password of 8 characters or more. */
const schema = {
  '~standard': {
    version: 1,
    vendor: 'test',
    validate(value) {
      const issues = [
        !value.name && { path: ['name'], message: 'Enter a name.' },
        value.password.length < 8 && { path: ['password'], message: 'Use 8 characters.' },
      ].filter(Boolean);

      return issues.length > 0 ? { issues } : { value };
    },
  },
};

const defaults = { name: '', password: '' };

function makeForm(options) {
  let form;

  function Host() {
    form = useForm(schema, { defaults, onSubmit: async () => undefined, ...options });

    return null;
  }

  renderToString(createElement(Host));

  return form;
}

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

const errorsOf = (form, path) => bindingOf(form, path).errors.join('|');

/** The form's `valid`, as a part reading it renders now. */
function validOf(form) {
  let valid;

  function Reader() {
    valid = useFormStore(form, (state) => state.valid);

    return null;
  }

  renderToString(createElement(Reader));

  return valid;
}

test("'submit', the default: nothing shows until the first submit, then every field's", async () => {
  const form = makeForm();

  bindingOf(form, 'password').onValueChange('short');
  bindingOf(form, 'password').onBlur();
  assert.equal(errorsOf(form, 'password'), '');

  assert.equal(await form.submitForm(), false);
  assert.equal(errorsOf(form, 'name'), 'Enter a name.');
  assert.equal(errorsOf(form, 'password'), 'Use 8 characters.');
});

test("'change': a field shows its errors once the person has changed it, and as it changes", () => {
  const form = makeForm({ validate: 'change' });

  assert.equal(errorsOf(form, 'password'), '');

  bindingOf(form, 'password').onValueChange('short');
  assert.equal(errorsOf(form, 'password'), 'Use 8 characters.');
  // The name, not changed yet, stays quiet though empty.
  assert.equal(errorsOf(form, 'name'), '');

  bindingOf(form, 'password').onValueChange('long enough');
  assert.equal(errorsOf(form, 'password'), '');

  // A value set by the app isn't the person's change.
  form.setValue('name', '');
  assert.equal(errorsOf(form, 'name'), '');
});

test("'blur': a field shows its errors once the person has left it, then as it changes", () => {
  const form = makeForm({ validate: 'blur' });

  bindingOf(form, 'password').onValueChange('short');
  assert.equal(errorsOf(form, 'password'), '');

  bindingOf(form, 'password').onBlur();
  assert.equal(errorsOf(form, 'password'), 'Use 8 characters.');

  bindingOf(form, 'password').onValueChange('long enough');
  assert.equal(errorsOf(form, 'password'), '');

  // Left without a change: an empty name says so.
  bindingOf(form, 'name').onBlur();
  assert.equal(errorsOf(form, 'name'), 'Enter a name.');
});

test('a reset hides the errors again until the person changes or leaves the field', () => {
  const form = makeForm({ validate: 'blur' });

  bindingOf(form, 'name').onBlur();
  assert.equal(errorsOf(form, 'name'), 'Enter a name.');

  form.reset();
  assert.equal(errorsOf(form, 'name'), '');
});

test('valid follows the values in every mode, whether the errors show yet or not', async () => {
  for (const validate of ['submit', 'change', 'blur']) {
    const form = makeForm({ validate });

    assert.equal(validOf(form), false, validate);

    form.setValue('name', 'Ana');
    form.setValue('password', 'long enough');
    assert.equal(validOf(form), true, validate);

    form.setValue('password', 'short');
    assert.equal(validOf(form), false, validate);
  }
});

test('valid is false while the server refuses a field or a control holds refused text', async () => {
  const form = makeForm({
    defaults: { name: 'Ana', password: 'long enough' },
    onSubmit: async () => ({
      ok: false,
      error: { code: 'names.taken', detail: 'Taken', fields: { name: ['Taken'] } },
    }),
  });

  assert.equal(validOf(form), true);

  await form.submitForm();
  assert.equal(validOf(form), false);

  // The person changes the refused field: the refusal goes.
  bindingOf(form, 'name').onValueChange('Ion');
  assert.equal(validOf(form), true);

  form.store.core.setControlIssue('name', { message: 'Half a date' });
  assert.equal(validOf(form), false);
});
