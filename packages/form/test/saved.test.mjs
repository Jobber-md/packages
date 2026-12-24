import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createElement } from 'react';
import { renderToString } from 'react-dom/server';

import { useForm, useFormStore } from '../dist/use-form.js';

/** A Standard Schema that trims the title, as a saved value differs from what was typed. */
const schema = {
  '~standard': {
    version: 1,
    vendor: 'test',
    validate: (value) => ({ value: { ...value, title: value.title.trim() } }),
  },
};

const defaults = { title: '', note: '', texts: { en: '', fr: '' } };

/** A form whose request waits for `answer(result)`. */
function makeForm({ save = (values, actions) => actions.saved(values), ...options } = {}) {
  let form;
  let answer;

  function Host() {
    form = useForm(schema, {
      defaults,
      onSubmit: async (values, actions) => {
        const result = await new Promise((resolve) => {
          answer = resolve;
        });

        if (result?.ok !== false) {
          save(values, actions);
        }

        return result;
      },
      ...options,
    });

    return null;
  }

  renderToString(createElement(Host));

  return { form, answer: (result) => answer(result) };
}

/** Whether the form differs from its starting point, as a part reading it renders now. */
function changedOf(form) {
  let changed;

  function Reader() {
    changed = useFormStore(form, (state) => state.changed);

    return null;
  }

  renderToString(createElement(Reader));

  return changed;
}

test('nothing typed since: the saved values are the starting point', async () => {
  const { form, answer } = makeForm();

  form.setValue('title', ' Greeting ');

  const sending = form.submitForm();

  answer();
  await sending;

  assert.equal(form.getValues().title, 'Greeting');
  assert.equal(changedOf(form), false);
});

test('typed while the request was on its way: it stays, and is still to save', async () => {
  const { form, answer } = makeForm();

  form.setValue('title', ' Greeting ');

  const sending = form.submitForm();

  form.setValue('note', 'Call back');
  form.setValue('texts.fr', 'Hello');
  answer();
  await sending;

  assert.deepEqual(form.getValues(), {
    title: 'Greeting',
    note: 'Call back',
    texts: { en: '', fr: 'Hello' },
  });
  assert.equal(changedOf(form), true);

  // Back to the starting point is what was saved, not what the form began with.
  form.reset();
  assert.deepEqual(form.getValues(), { ...defaults, title: 'Greeting' });
});

test('the same field typed further keeps the newer text, and one put back stays put back', async () => {
  const { form, answer } = makeForm();

  form.setValue('title', 'One');

  const sending = form.submitForm();

  form.setValue('title', 'One two');
  form.setValue('note', 'x');
  form.setValue('note', '');
  answer();
  await sending;

  assert.equal(form.getValues().title, 'One two');
  assert.equal(form.getValues().note, '');
});

test("a control's refusal typed meanwhile stays, and holds the next submit", async () => {
  const { form, answer } = makeForm();
  const sending = form.submitForm();

  form.field('note').core.setControlIssue('note', { message: 'Not a date.' });
  answer();
  await sending;

  assert.equal(await form.submitForm(), false);
});

test('a refused submit keeps the starting point', async () => {
  const { form, answer } = makeForm();

  form.setValue('title', 'One');

  const sending = form.submitForm();

  answer({ ok: false, error: { detail: 'No.' } });

  assert.equal(await sending, false);
  assert.equal(form.getValues().title, 'One');
  assert.equal(changedOf(form), true);
});

test('reset(values) in onSubmit still takes the whole form', async () => {
  const { form, answer } = makeForm({ save: (values, actions) => actions.reset(values) });
  const sending = form.submitForm();

  form.setValue('note', 'x');
  answer();
  await sending;

  assert.equal(form.getValues().note, '');
});
