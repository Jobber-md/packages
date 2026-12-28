import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createElement } from 'react';
import { renderToString } from 'react-dom/server';

import { focusFirstInvalid } from '../dist/focus.js';
import { useField, useFieldList, useForm, useFormStore } from '../dist/use-form.js';

const defaults = { email: '', company: { name: '', city: '' }, guests: [{ name: 'Ana' }] };

const required = (value, path) =>
  value === '' ? [{ path, message: `Enter ${path.join('.')}` }] : [];

/** Every text must be there. */
const schema = {
  '~standard': {
    version: 1,
    vendor: 'test',
    validate(value) {
      const issues = [
        ...required(value.email, ['email']),
        ...required(value.company.name, ['company', 'name']),
        ...required(value.company.city, ['company', 'city']),
        ...value.guests.flatMap(({ name }, index) => required(name, ['guests', index, 'name'])),
      ];

      return issues.length > 0 ? { issues } : { value };
    },
  },
};

/** What `focusFirstInvalid` asks of an element, with these controls invalid in it. */
const root = (...controls) => ({ querySelectorAll: () => controls });

function rendered(hook) {
  let result;

  function Host() {
    result = hook();

    return null;
  }

  renderToString(createElement(Host));

  return result;
}

const makeForm = (options) =>
  rendered(() => useForm(schema, { defaults, onSubmit: async () => undefined, ...options }));

const errorsOf = (form, path) => rendered(() => useField(form.field(path))).errors.join('|');
const viewOf = (form) => rendered(() => useFormStore(form, ({ ...state }) => state));

for (const validate of ['submit', 'change', 'blur']) {
  test(`with validate '${validate}' check shows the errors of its own paths alone`, () => {
    const form = makeForm({ validate });

    assert.equal(form.check(['email']), false);
    assert.equal(errorsOf(form, 'email'), 'Enter email');
    assert.equal(errorsOf(form, 'company.name'), '');
    assert.equal(viewOf(form).attempted, false);
  });
}

test('check is true once its own paths are valid, whatever the others are', () => {
  const form = makeForm();

  assert.equal(form.check(['email']), false);
  form.setValue('email', 'ana@example.com');
  // As after a submit, each change checks again.
  assert.equal(errorsOf(form, 'email'), '');
  assert.equal(form.check(['email']), true);

  form.setValue('email', '');
  assert.equal(errorsOf(form, 'email'), 'Enter email');
  assert.equal(viewOf(form).valid, false);
});

test("a group's path checks all that is under it", () => {
  const form = makeForm();

  form.setValue('company.name', 'Northwind Bakery');
  assert.equal(form.check(['company']), false);
  assert.equal(errorsOf(form, 'company.name'), '');
  assert.equal(errorsOf(form, 'company.city'), 'Enter company.city');

  form.setValue('company.city', 'Oslo');
  assert.equal(form.check(['company']), true);
});

test('the paths checked add up, and a reset or a save forgets them', async () => {
  const form = makeForm();

  form.check(['email']);
  form.check(['company']);
  assert.equal(errorsOf(form, 'email'), 'Enter email');
  assert.equal(errorsOf(form, 'company.name'), 'Enter company.name');

  form.reset();
  assert.equal(errorsOf(form, 'email'), '');

  const saving = makeForm({
    defaults: { email: 'ana@example.com', company: { name: 'A', city: 'B' }, guests: [] },
    onSubmit: async (values, actions) => {
      actions.saved(values);
    },
  });

  saving.check(['email']);
  await saving.submitForm();
  saving.setValue('email', '');
  assert.equal(errorsOf(saving, 'email'), '');
});

test('text a control refused holds its part, and no other', () => {
  const form = makeForm({
    defaults: { ...defaults, email: 'ana@example.com', company: { name: 'A', city: 'B' } },
  });

  form.store.core.setControlIssue('company.city', { message: 'Half typed' });
  assert.equal(form.check(['email']), true);
  assert.equal(form.check(['company']), false);
});

test('a refusal of the server holds no part, as it holds no submit', () => {
  const form = makeForm({ defaults: { ...defaults, email: 'ana@example.com' } });

  form.refuse('email', 'Taken');
  assert.equal(form.check(['email']), true);
  assert.equal(errorsOf(form, 'email'), 'Taken');
});

test("a list's row checked keeps showing its errors where it goes", () => {
  const form = makeForm({ defaults: { ...defaults, guests: [{ name: 'Ana' }, { name: '' }] } });
  const list = () => rendered(() => useFieldList(form.field('guests')));

  assert.equal(form.check(['guests.1']), false);
  list().remove(list().rows[0].key);
  assert.equal(errorsOf(form, 'guests.0.name'), 'Enter guests.0.name');
  list().append({ name: '' });
  assert.equal(errorsOf(form, 'guests.1.name'), '');
});

test('the focus goes to the first invalid control on the screen, past a panel kept hidden', () => {
  const focused = [];
  const control = (name, visible) => ({
    tabIndex: 0,
    focus: () => focused.push(name),
    ...(visible !== undefined && { checkVisibility: () => visible }),
  });
  focusFirstInvalid(root(control('hidden', false), control('shown', true), control('next', true)));
  // A DOM that can't say, a test's.
  focusFirstInvalid(root(control('unknown')));
  focusFirstInvalid(root(control('hidden', false)));
  focusFirstInvalid(root());

  assert.deepEqual(focused, ['shown', 'unknown']);
});
