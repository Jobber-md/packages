import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createElement } from 'react';
import { renderToString } from 'react-dom/server';

import { useField, useForm, useFormStore } from '../dist/use-form.js';

const schema = {
  '~standard': { version: 1, vendor: 'test', validate: (value) => ({ value }) },
};

/** What a hook gives in a render now. */
function rendered(hook) {
  let result;

  function Host() {
    result = hook();

    return null;
  }

  renderToString(createElement(Host));

  return result;
}

const makeForm = (value, onSubmit = async () => undefined) =>
  rendered(() => useForm(schema, { defaults: { value }, onSubmit }));

const changedOf = (form) => rendered(() => useFormStore(form, (state) => state.changed));

/** Whether the form counts `next` over `value` as a change, which its field must say too. */
function changes(value, next) {
  const form = makeForm(value);

  form.setValue('value', next);

  const changed = changedOf(form);

  assert.equal(rendered(() => useField(form.field('value'))).dirty, changed);

  return changed;
}

const pdf = (name, text = name) => new File([text], name, { type: 'application/pdf' });

test('another file is a change, alone, in a list and in an object', () => {
  const file = pdf('a.pdf');

  assert.equal(changes(file, pdf('b.pdf')), true);
  assert.equal(changes([file], [pdf('b.pdf')]), true);
  assert.equal(changes({ scan: file }, { scan: pdf('b.pdf') }), true);
  // Its name says nothing of what is in it.
  assert.equal(changes(file, pdf('a.pdf', 'corrected')), true);
});

test('the same file is no change, in a new list too', () => {
  const file = pdf('a.pdf');

  assert.equal(changes(file, file), false);
  assert.equal(changes([file], [file]), false);
});

test('a bigint is compared by its value', () => {
  assert.equal(changes(1n, 2n), true);
  assert.equal(changes({ sum: 1n }, { sum: 1n }), false);
});

test('a value written anew with the same in it is no change', () => {
  assert.equal(
    changes({ days: [1, 2], at: { from: '09:00' } }, { days: [1, 2], at: { from: '09:00' } }),
    false,
  );
  assert.equal(changes({ from: 1, to: 2 }, { to: 2, from: 1 }), false);
  assert.equal(changes(new Date(0), new Date(0)), false);
  assert.equal(changes(new URL('https://example.com/a'), new URL('https://example.com/a')), false);
  assert.equal(changes(0, -0), false);
});

test('a key left undefined is as one that is not there, and null is a value', () => {
  assert.equal(changes({ name: 'Ana' }, { name: 'Ana', note: undefined }), false);
  assert.equal(changes({ name: 'Ana', note: undefined }, { name: 'Ana' }), false);
  assert.equal(changes({ name: 'Ana' }, { name: 'Ana', note: null }), true);
});

test('what differs is a change', () => {
  assert.equal(changes(new Date(0), new Date(1)), true);
  assert.equal(changes([1, 2], [2, 1]), true);
  assert.equal(changes([1], [1, 2]), true);
  assert.equal(changes([], {}), true);
  assert.equal(changes(null, {}), true);
});

test('a file chosen while a submit was on its way stays after saved', async () => {
  const [sent, later] = [pdf('a.pdf'), pdf('b.pdf')];
  const form = makeForm(null, async (values, actions) => {
    actions.setValue('value', later);
    actions.saved(values);
  });

  form.setValue('value', sent);
  await form.submitForm();

  assert.equal(form.getValues().value, later);
  assert.equal(changedOf(form), true);
});
