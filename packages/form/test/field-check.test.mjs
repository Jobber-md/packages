import assert from 'node:assert/strict';
import { afterEach, beforeEach, mock, test } from 'node:test';

import { createElement } from 'react';
import { renderToString } from 'react-dom/server';

import { createFieldCheck } from '../dist/field-check.js';
import { useField, useFieldList, useForm, useFormStore } from '../dist/use-form.js';

const DELAY = 300;

/** An address of three letters or more: what the schema says before a server is asked. */
const schema = {
  '~standard': {
    version: 1,
    vendor: 'test',
    validate: (value) =>
      (value.address ?? '').length < 3
        ? { issues: [{ path: ['address'], message: 'Too short' }] }
        : { value },
  },
};

const anyValues = {
  '~standard': { version: 1, vendor: 'test', validate: (value) => ({ value }) },
};

const taken = { ok: false, error: { detail: 'Taken' } };
const free = { ok: true, data: 'free' };

function rendered(hook) {
  let result;

  function Host() {
    result = hook();

    return null;
  }

  renderToString(createElement(Host));

  return result;
}

const makeForm = (options, of = schema) =>
  rendered(() =>
    useForm(of, { defaults: { address: '' }, onSubmit: async () => undefined, ...options }),
  );

const errorsOf = (form, path = 'address') =>
  rendered(() => useField(form.field(path))).errors.join('|');

/** Every answer that is due comes: a promise's continuations, a few deep. */
const settle = async () => {
  for (let turn = 0; turn < 10; turn += 1) {
    await Promise.resolve();
  }
};

/** Typing rests, and the check is sent. */
const rest = async () => {
  mock.timers.tick(DELAY);
  await settle();
};

/** A server that answers when told to, and a check of `address` that asks it. */
function makeCheck(form, { path = 'address', delay = DELAY } = {}) {
  const calls = [];
  const check = createFieldCheck();

  check.setCheck(
    (value, signal) =>
      new Promise((resolve, reject) => {
        calls.push({
          value,
          signal,
          answer: async (result) => {
            resolve(result);
            await settle();
          },
          fail: async (error) => {
            reject(error);
            await settle();
          },
        });
      }),
  );

  const leave = check.watch(form.field(path), delay);

  return { check, calls, leave };
}

beforeEach(() => mock.timers.enable({ apis: ['setTimeout'] }));
afterEach(() => mock.timers.reset());

test('a value is checked once typing rests, and refused under its field until it changes', async () => {
  const form = makeForm();
  const { check, calls } = makeCheck(form);

  form.setValue('address', 'nort');
  mock.timers.tick(DELAY - 1);
  form.setValue('address', 'north');
  mock.timers.tick(DELAY - 1);
  assert.equal(calls.length, 0);
  assert.equal(check.get().checking, false);

  mock.timers.tick(1);
  assert.deepEqual(
    calls.map((call) => call.value),
    ['north'],
  );
  assert.equal(check.get().checking, true);

  await calls[0].answer(taken);
  assert.deepEqual(check.get(), { checking: false, passed: undefined });
  assert.equal(errorsOf(form), 'Taken');

  form.setValue('address', 'northwind');
  assert.equal(errorsOf(form), '');
});

test('a value taken is `passed`, with what the server said, until it changes', async () => {
  const form = makeForm();
  const { check, calls } = makeCheck(form);

  form.setValue('address', 'north');
  await rest();
  await calls[0].answer(free);
  assert.equal(check.get().passed, free);

  form.setValue('address', 'northw');
  assert.equal(check.get().passed, undefined);
});

test('a change stops the check on its way, and its late answer says nothing', async () => {
  const form = makeForm();
  const { check, calls } = makeCheck(form);

  form.setValue('address', 'north');
  await rest();
  form.setValue('address', 'south');
  assert.equal(calls[0].signal.aborted, true);
  assert.equal(check.get().checking, false);

  await rest();
  await calls[0].answer(taken);
  assert.equal(errorsOf(form), '');
  assert.equal(check.get().checking, true);

  await calls[1].answer(free);
  assert.equal(check.get().passed, free);
});

test('nothing is asked about an empty value, one the schema refuses, or the one saved', async () => {
  const form = makeForm({ defaults: { address: 'north' } });
  const { calls } = makeCheck(form);

  await rest();

  for (const value of ['', '   ', 'no', 'north']) {
    form.setValue('address', value);
    await rest();
  }

  assert.equal(calls.length, 0);
  // The schema's own errors still wait for the submit.
  form.setValue('address', 'no');
  assert.equal(errorsOf(form), '');

  // A reset is no change of the person's either.
  form.reset({ address: 'south' });
  await rest();
  assert.equal(calls.length, 0);
});

test('a submit stops the check, and a value it saved is not asked about', async () => {
  const form = makeForm({
    onSubmit: async (values, actions) => {
      actions.saved(values);
    },
  });
  const { check, calls } = makeCheck(form);

  form.setValue('address', 'north');
  await rest();
  assert.equal(await form.submitForm(), true);
  assert.equal(calls[0].signal.aborted, true);
  assert.equal(check.get().checking, false);

  // Taken now, by this very form.
  await calls[0].answer(taken);
  assert.equal(errorsOf(form), '');

  form.setValue('address', 'south');
  form.setValue('address', 'north');
  await rest();
  assert.equal(calls.length, 1);
});

test('a refused value counts against `valid` and does not hold the submit', async () => {
  const sent = [];
  const form = makeForm({
    onSubmit: async (values) => {
      sent.push(values.address);
    },
  });
  const { calls } = makeCheck(form);

  form.setValue('address', 'north');
  await rest();
  await calls[0].answer(taken);
  assert.equal(
    rendered(() => useFormStore(form, (state) => state.valid)),
    false,
  );

  await form.submitForm();
  assert.deepEqual(sent, ['north']);
});

test('run checks at once, the value the form started with too, and once while it is on its way', async () => {
  const form = makeForm({ defaults: { address: 'north' } });
  const { check, calls } = makeCheck(form, { delay: false });

  form.setValue('address', 'south');
  await rest();
  form.setValue('address', 'north');
  await rest();
  assert.equal(calls.length, 0);

  const runs = [check.run(), check.run()];

  assert.equal(calls.length, 1);
  await calls[0].answer(taken);
  await Promise.all(runs);
  assert.equal(errorsOf(form), 'Taken');

  // Asked again, it is answered again.
  void check.run();
  await calls[1].answer(free);
  assert.equal(errorsOf(form), '');
  assert.equal(check.get().passed, free);
});

test('run in place of the pause sends one check', async () => {
  const form = makeForm();
  const { check, calls } = makeCheck(form);

  form.setValue('address', 'north');
  void check.run();
  await rest();
  assert.equal(calls.length, 1);
});

test('what a check throws goes to the caller, and nothing is said of the value', async () => {
  const form = makeForm();
  const { check, calls } = makeCheck(form, { delay: false });

  form.setValue('address', 'north');

  const run = check.run();
  const failed = assert.rejects(run, /away/);

  await calls[0].fail(new Error('The server is away'));
  await failed;
  assert.deepEqual(check.get(), { checking: false, passed: undefined });
  assert.equal(errorsOf(form), '');
});

test('a check stopped may throw: no one hears of it', async () => {
  const form = makeForm();
  const { check, calls, leave } = makeCheck(form, { delay: false });

  form.setValue('address', 'north');

  const run = check.run();

  leave();
  await calls[0].fail(new Error('Aborted'));
  await run;
  assert.equal(check.get().checking, false);
});

test('a check that says nothing leaves the field as it was', async () => {
  const form = makeForm();
  const { check, calls } = makeCheck(form);

  form.setValue('address', 'north');
  await rest();
  await calls[0].answer(undefined);
  assert.deepEqual(check.get(), { checking: false, passed: undefined });
  assert.equal(errorsOf(form), '');
});

test("a list's row that moves keeps its answer, and one no one changed isn't asked about", async () => {
  const form = makeForm(
    { defaults: { codes: [{ id: 'A1' }, { id: 'B2' }, { id: 'C3' }] } },
    anyValues,
  );
  const list = () => rendered(() => useFieldList(form.field('codes')));
  const b = makeCheck(form, { path: 'codes.1.id' });
  const c = makeCheck(form, { path: 'codes.2.id' });

  form.setValue('codes.2.id', 'C4');
  await rest();
  await c.calls[0].answer(free);

  list().remove(list().rows[0].key);
  // What the rows' effects do once they draw at their new places.
  b.leave();
  c.leave();
  b.check.watch(form.field('codes.0.id'), DELAY);
  c.check.watch(form.field('codes.1.id'), DELAY);
  await rest();

  assert.equal(b.calls.length, 0);
  assert.equal(c.calls.length, 1);
  assert.equal(c.check.get().passed, free);
});

test('a field shown again with a value never checked is checked', async () => {
  const form = makeForm();
  const { check, calls, leave } = makeCheck(form);

  form.setValue('address', 'north');
  leave();
  await rest();
  assert.equal(calls.length, 0);

  check.watch(form.field('address'), DELAY);
  await rest();
  assert.equal(calls.length, 1);
});
