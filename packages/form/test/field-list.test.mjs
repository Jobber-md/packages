import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createElement } from 'react';
import { renderToString } from 'react-dom/server';

import {
  subField,
  useControlRefused,
  useControlResets,
  useField,
  useFieldList,
  useForm,
  useFormStore,
} from '../dist/use-form.js';

/** A guest needs a name, and the list a guest: what a Standard Schema of an app would say. */
const schema = {
  '~standard': {
    version: 1,
    vendor: 'test',
    validate(value) {
      const issues = [
        ...(value.guests.length === 0 ? [{ path: ['guests'], message: 'Add a guest' }] : []),
        ...value.guests.flatMap(({ name }, index) =>
          name === '' ? [{ path: ['guests', index, 'name'], message: 'Enter a name' }] : [],
        ),
      ];

      return issues.length > 0 ? { issues } : { value };
    },
  },
};

const anyValues = {
  '~standard': { version: 1, vendor: 'test', validate: (value) => ({ value }) },
};

const guest = (name) => ({ name, phones: [] });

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

const makeForm = (options, of = schema) =>
  rendered(() =>
    useForm(of, {
      defaults: { guests: ['Ana', 'Ben', 'Cleo'].map(guest) },
      onSubmit: async () => undefined,
      ...options,
    }),
  );

const listOf = (form) => rendered(() => useFieldList(form.field('guests')));
const keysOf = (form) => listOf(form).rows.map((row) => row.key);
const namesOf = (form) => form.getValues().guests.map(({ name }) => name);
const nameOf = (form, index) => rendered(() => useField(form.field(`guests.${index}.name`)));
const valid = (form) => rendered(() => useFormStore(form, (state) => state.valid));

/** A form whose submit refused Ben's name. */
async function refusedBen() {
  const form = makeForm({
    onSubmit: async () => ({
      ok: false,
      error: { detail: 'Check the guests', fields: { 'guests.1.name': ['Ben is taken'] } },
    }),
  });

  await form.submitForm();

  return form;
}

test('a row keeps its key where it goes, and a new one gets a key of its own', () => {
  const form = makeForm();
  const [ana, ben, cleo] = keysOf(form);

  listOf(form).move(cleo, 0);
  assert.deepEqual(namesOf(form), ['Cleo', 'Ana', 'Ben']);
  assert.deepEqual(keysOf(form), [cleo, ana, ben]);

  listOf(form).remove(ana);
  listOf(form).append(guest('Dan'));
  listOf(form).insert(0, guest('Eve'));
  assert.deepEqual(namesOf(form), ['Eve', 'Cleo', 'Ben', 'Dan']);

  const [eve, , , dan] = keysOf(form);

  assert.deepEqual(keysOf(form), [eve, cleo, ben, dan]);
  assert.equal(new Set([ana, ben, cleo, dan, eve]).size, 5);
});

test("a row's field is the path of the place it stands in", () => {
  const form = makeForm();
  const [ana] = keysOf(form);

  listOf(form).move(ana, 2);

  const row = listOf(form).rows[2];

  assert.equal(row.key, ana);
  assert.equal(subField(row.field, 'name'), subField(form.field('guests.2'), 'name'));
  assert.equal(rendered(() => useField(subField(row.field, 'name'))).value, 'Ana');
});

test('reorder takes the order of the keys, and loses no row it does not name', () => {
  const form = makeForm();
  const [ana, ben, cleo] = keysOf(form);

  listOf(form).reorder([cleo, 'gone', ana]);
  assert.deepEqual(namesOf(form), ['Cleo', 'Ana', 'Ben']);
  assert.deepEqual(keysOf(form), [cleo, ana, ben]);
});

test('a key that is gone, or an order as it was, changes nothing and tells no listener', () => {
  const calls = [];
  const form = makeForm({ onFieldChange: { guests: (guests) => calls.push(guests.length) } });
  const [ana, ben] = keysOf(form);
  const list = listOf(form);

  list.remove(ben);
  // A second click before the list has drawn again.
  list.remove(ben);
  list.move(ben, 0);
  list.move(ana, 0);
  list.reorder(keysOf(form));

  assert.deepEqual(namesOf(form), ['Ana', 'Cleo']);
  assert.deepEqual(calls, [2]);
});

test("a refusal goes with its row, and out of the form with the row's removal", async () => {
  const form = await refusedBen();
  const [ana, ben] = keysOf(form);

  listOf(form).remove(ana);
  assert.deepEqual(nameOf(form, 0).errors, ['Ben is taken']);
  assert.deepEqual(nameOf(form, 1).errors, []);

  listOf(form).move(ben, 1);
  assert.deepEqual(nameOf(form, 0).errors, []);
  assert.deepEqual(nameOf(form, 1).errors, ['Ben is taken']);
  assert.equal(valid(form), false);

  listOf(form).remove(ben);
  assert.equal(valid(form), true);
});

test('a list written whole by setValue drops the refusals of the values it changes', async () => {
  const form = await refusedBen();

  form.setValue('guests', form.getValues().guests.with(0, guest('Zoe')));
  assert.deepEqual(nameOf(form, 1).errors, ['Ben is taken']);

  form.setValue('guests', form.getValues().guests.slice(1));
  assert.deepEqual(nameOf(form, 1).errors, []);
  assert.equal(valid(form), true);
});

test("a control's own refusal goes with its row, and leaving the old path doesn't take another's", () => {
  const form = makeForm({}, anyValues);
  const { core } = form.store;
  const [ana] = keysOf(form);
  const refused = (index) => rendered(() => useControlRefused(form.field(`guests.${index}.name`)));
  const ben = {};
  const cleo = {};

  core.setControlIssue('guests.1.name', { message: 'Half typed' }, ben);
  core.setControlIssue('guests.2.name', { message: 'Half typed' }, cleo);
  listOf(form).remove(ana);
  // What the controls' effects do once they draw at their new paths.
  core.leaveControl(ben, 'guests.0.name');
  core.leaveControl(cleo, 'guests.1.name');

  assert.deepEqual([refused(0), refused(1), refused(2)], [true, true, false]);

  core.leaveControl(ben);
  assert.deepEqual([refused(0), refused(1)], [false, true]);
});

test("whether a row was left and its control's resets go with it", () => {
  const form = makeForm();
  const [ana, , cleo] = keysOf(form);
  const resets = (index) => rendered(() => useControlResets(form.field(`guests.${index}.name`)));

  form.field('guests.2.name');
  form.reset();
  assert.equal(resets(2), 1);

  nameOf(form, 2).onBlur();
  listOf(form).move(cleo, 0);
  assert.equal(nameOf(form, 0).touched, true);
  assert.equal(nameOf(form, 2).touched, false);
  assert.equal(resets(0), 1);

  listOf(form).remove(ana);
  assert.equal(nameOf(form, 0).touched, true);
});

for (const validate of ['change', 'blur']) {
  test(`with validate '${validate}' a new row shows no errors until its own field does, the list shows its own`, () => {
    const form = makeForm({ validate });

    listOf(form).append(guest(''));
    assert.deepEqual(nameOf(form, 3).errors, []);
    assert.equal(valid(form), false);

    nameOf(form, 3).onValueChange('');
    nameOf(form, 3).onBlur();
    assert.deepEqual(nameOf(form, 3).errors, ['Enter a name']);

    for (const key of keysOf(form)) {
      listOf(form).remove(key);
    }

    assert.deepEqual(listOf(form).errors, ['Add a guest']);
  });
}

test('a list in a row keeps its keys when the row moves', () => {
  const form = makeForm();
  const phonesOf = (index) => rendered(() => useFieldList(form.field(`guests.${index}.phones`)));
  const [ana] = keysOf(form);

  phonesOf(0).append('+37360000001');
  phonesOf(0).append('+37360000002');
  phonesOf(0).move(phonesOf(0).rows[1].key, 0);

  const keys = phonesOf(0).rows.map((row) => row.key);

  listOf(form).move(ana, 2);
  assert.deepEqual(
    phonesOf(2).rows.map((row) => row.key),
    keys,
  );
  assert.deepEqual(form.getValues().guests[2].phones, ['+37360000002', '+37360000001']);
  assert.deepEqual(phonesOf(0).rows, []);
});

test('a list not set yet is empty, and takes its first row', () => {
  const form = makeForm({ defaults: { guests: null } }, anyValues);

  assert.deepEqual(listOf(form).rows, []);
  listOf(form).append(guest('Ana'));
  assert.deepEqual(namesOf(form), ['Ana']);
});

test('a reset gives an arranged list new rows, and a save keeps those there are', async () => {
  const form = makeForm({
    onSubmit: async (values, actions) => {
      actions.saved(values);
    },
  });

  listOf(form).append(guest('Dan'));
  listOf(form).move(keysOf(form)[3], 0);

  const keys = keysOf(form);

  await form.submitForm();
  assert.deepEqual(keysOf(form), keys);
  assert.equal(
    rendered(() => useFormStore(form, (state) => state.changed)),
    false,
  );

  form.reset();
  assert.equal(keysOf(form).length, 4);
  assert.equal(new Set([...keys, ...keysOf(form)]).size, 8);
});

test('a list written longer or shorter by setValue keeps the keys of the rows by place', () => {
  const form = makeForm();

  listOf(form).move(keysOf(form)[2], 0);

  const keys = keysOf(form);

  form.setValue('guests', [...form.getValues().guests, guest('Dan')]);
  assert.deepEqual(keysOf(form).slice(0, 3), keys);
  assert.equal(new Set(keysOf(form)).size, 4);

  form.setValue('guests', [guest('Eve')]);
  assert.deepEqual(keysOf(form), keys.slice(0, 1));
});
