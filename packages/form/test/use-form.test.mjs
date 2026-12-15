import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createElement } from 'react';
import { renderToString } from 'react-dom/server';

import { subField, subFields, useField, useForm } from '../dist/use-form.js';

/** A Standard Schema that takes any values: these tests are about what the server says. */
const schema = {
  '~standard': { version: 1, vendor: 'test', validate: (value) => ({ value }) },
};

const defaults = { name: '', address: { city: '' } };

/** A form of useForm, made by a render as an app makes it. */
function makeForm(options) {
  let form;

  function Host() {
    form = useForm(schema, { defaults, ...options });

    return null;
  }

  renderToString(createElement(Host));

  return form;
}

/*
 * A field on the screen. The server render runs no effects, so the field's own `show`
 * (what useField's effect calls) is called here, as a mounted field would.
 */
function mount(form, path) {
  return form.field(path).core.show(path);
}

/** What a field of this path shows when it renders now. */
function errorsOf(form, path) {
  function Field() {
    return useField(form.field(path)).errors.join('|');
  }

  return renderToString(createElement(Field));
}

const refusal = {
  ok: false,
  error: {
    code: 'validation',
    detail: 'Check the fields',
    fields: { name: ['Taken'], 'address.city': ['Unknown city'] },
  },
};

test('a refusal for a field not on the screen is kept, shows when it mounts, and reaches onError', async () => {
  const errors = [];
  const form = makeForm({
    onSubmit: async () => refusal,
    onError: (problem, hidden) => errors.push([problem.detail, hidden]),
  });

  mount(form, 'name');

  assert.equal(await form.submitForm(), false);
  assert.deepEqual(errors, [['Check the fields', ['address.city']]]);
  assert.equal(errorsOf(form, 'name'), 'Taken');

  // The section with the city opens later: its field shows the refusal it missed.
  mount(form, 'address.city');
  assert.equal(errorsOf(form, 'address.city'), 'Unknown city');
});

test('onError stays quiet when every refused field is on the screen', async () => {
  const errors = [];
  const form = makeForm({
    onSubmit: async () => refusal,
    onError: (problem, hidden) => errors.push([problem.detail, hidden]),
  });

  mount(form, 'name');
  mount(form, 'address.city');

  assert.equal(await form.submitForm(), false);
  assert.deepEqual(errors, []);
});

test('a refusal without fields, or with none the form has, reaches onError with no paths', async () => {
  const errors = [];
  const form = makeForm({
    onSubmit: async () => ({
      ok: false,
      error: { code: 'unavailable', detail: 'Try again later' },
    }),
    onError: (problem, hidden) => errors.push([problem.detail, hidden]),
  });

  await form.submitForm();

  const mapped = makeForm({
    onSubmit: async () => ({
      ok: false,
      error: { code: 'files.too-big', detail: 'Wrong file', fields: { fileId: ['Too big'] } },
    }),
    onError: (problem, hidden) => errors.push([problem.detail, hidden]),
    fieldPath: () => undefined,
  });

  await mapped.submitForm();

  assert.deepEqual(errors, [
    ['Try again later', []],
    ['Wrong file', []],
  ]);
});

test('onError gets the problem as the result gave it, its code and members with it', async () => {
  const problems = [];
  const form = makeForm({
    onSubmit: async () => refusal,
    onError: (problem) => problems.push(problem),
  });

  await form.submitForm();

  assert.equal(problems.length, 1);
  assert.equal(problems[0], refusal.error);
});

test('a save that goes through drops the refusals kept for fields not on the screen', async () => {
  let outcome = refusal;
  const form = makeForm({ onSubmit: async () => outcome });

  await form.submitForm();
  outcome = { ok: true };
  assert.equal(await form.submitForm(), true);

  mount(form, 'address.city');
  assert.equal(errorsOf(form, 'address.city'), '');
});

test('an onSubmit that throws, without onThrow, rejects the submit and leaves the form ready', async () => {
  const failure = new Error('Network down');
  const form = makeForm({
    onSubmit: async () => {
      throw failure;
    },
  });

  await assert.rejects(form.submitForm(), failure);
  assert.equal(form.store.core.get().pending, false);
});

test('onThrow turns a throw into a refusal, and lets through what it does not take', async () => {
  const errors = [];
  const refused = new Error('Refused');
  const other = new Error('Bug');
  let thrown = refused;
  const form = makeForm({
    onSubmit: async () => {
      throw thrown;
    },
    onThrow: (error) => (error === refused ? refusal : undefined),
    onError: (problem, hidden) => errors.push([problem.detail, hidden]),
  });

  mount(form, 'name');

  assert.equal(await form.submitForm(), false);
  assert.deepEqual(errors, [['Check the fields', ['address.city']]]);
  assert.equal(errorsOf(form, 'name'), 'Taken');

  thrown = other;
  await assert.rejects(form.submitForm(), other);
  assert.equal(form.store.core.get().pending, false);
});

test('onThrow may say a throw was a success', async () => {
  const saved = [];
  const form = makeForm({
    onSubmit: async () => {
      throw new Error('Already saved');
    },
    onThrow: () => ({ ok: true }),
    onSuccess: (result) => saved.push(result),
  });

  assert.equal(await form.submitForm(), true);
  assert.deepEqual(saved, [{ ok: true }]);
});

test('onSuccess gets the checked values beside the result', async () => {
  const saved = [];
  const form = makeForm({
    onSubmit: async () => ({ ok: true }),
    onSuccess: (result, values) => saved.push([result, values]),
  });

  assert.equal(await form.submitForm(), true);
  assert.equal(saved.length, 1);
  assert.deepEqual(saved[0][0], { ok: true });
  assert.deepEqual(saved[0][1], form.store.core.get().values);
});

test('subFields gives a group the refs of the keys it edits, the same as subField', () => {
  const form = makeForm({ defaults: { window: { from: '09:00', to: '18:00', timeZone: 'UTC' } } });
  const window = form.field('window');
  const fields = subFields(window, ['from', 'to']);

  assert.deepEqual(Object.keys(fields), ['from', 'to']);
  assert.equal(fields.from.path, 'window.from');
  assert.equal(fields.to.path, 'window.to');
  assert.equal(fields.from, subField(window, 'from'));
  assert.equal(subFields(window, ['from', 'to']).to, fields.to);
});
