import assert from 'node:assert/strict';
import { mock, test } from 'node:test';

import { createElement } from 'react';
import { renderToString } from 'react-dom/server';

import * as datePicker from '@jobber-space/components/date-picker';
import * as dateTimePicker from '@jobber-space/components/date-time-picker';
import { usePart } from '@jobber-space/components/primitive';

// The picker's own primitive, which the package offers no app: the test reads its time and refusal.
import { dateTimePicker as primitive } from '../../components/dist/components/date-time-picker/date-time-picker.primitive.js';

/*
 * The kit's own picker, open from the start, since a server renders no closed popup. The time and
 * Clear keep the props their elements got, and a part put after the field's own calls the handlers
 * React would (`act`), between two that read what the picker holds.
 */
let act;
let time;
let clear;
let seen;

function Probe() {
  const state = {};

  const root = usePart(
    primitive,
    'root',
    {},
    {
      render: (_attrs, { timeIncomplete }) => {
        Object.assign(state, { timeIncomplete });

        return null;
      },
    },
  );

  const part = usePart(
    primitive,
    'time',
    {},
    {
      render: (_attrs, { time: shown, setTime }) => {
        Object.assign(state, { time: shown, setTime });

        return null;
      },
    },
  );

  seen.push(state);

  return [root, part];
}

function Act() {
  act(seen[0]);

  return null;
}

// `namedExports`, which Node 24 needs; Node 26 takes it too, warning it's deprecated for `exports`.
mock.module('@jobber-space/components/date-picker', {
  namedExports: {
    ...datePicker,
    DatePickerClear: (props) =>
      createElement(datePicker.DatePickerClear, {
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
    DateTimePicker: ({ children, ...props }) =>
      createElement(
        dateTimePicker.DateTimePicker,
        { ...props, defaultOpen: true },
        children,
        createElement(Probe, { key: 'before' }),
        createElement(Act, { key: 'act' }),
        createElement(Probe, { key: 'after' }),
      ),
    DateTimePickerTime: (props) =>
      createElement(dateTimePicker.DateTimePickerTime, {
        ...props,
        render: ({ children, ...given }) => {
          time = given;

          return createElement('div', null, children);
        },
      }),
  },
});

const { DateTimeField } = await import('../dist/fields/date-time-field.js');
const { useForm } = await import('../dist/use-form.js');

const schema = {
  '~standard': { version: 1, vendor: 'test', validate: (value) => ({ value }) },
};

/* What React hands a handler: its own event over the browser's, both with the same target. */
function reactEvent(type, target) {
  const nativeEvent = new Event(type, { cancelable: type === 'click' });

  Object.defineProperty(nativeEvent, 'target', { value: target });
  Object.defineProperty(nativeEvent, 'relatedTarget', { value: null });

  return {
    type,
    nativeEvent,
    target,
    currentTarget: target,
    preventDefault: () => nativeEvent.preventDefault(),
    isDefaultPrevented: () => nativeEvent.defaultPrevented,
  };
}

/* The focus leaves a time with these in its segments, ui-sdk's hidden input empty after them. */
function leave(values) {
  const inputs = [
    ...values.map((value) => ({ type: 'text', value })),
    { type: 'hidden', value: '' },
  ];
  const root = { querySelectorAll: () => inputs, contains: () => false };

  time.onBlur?.(reactEvent('focusout', { closest: () => root }));
}

const pressClear = () => clear.onClick(reactEvent('click'));

/* A form with `due` in it, and what it sends. */
function makeForm(due) {
  const sent = [];
  const held = {};

  function Host() {
    const form = useForm(schema, {
      defaults: { due },
      onSubmit: async (values) => {
        sent.push(values.due);
      },
    });

    Object.assign(held, { form });

    return null;
  }

  renderToString(createElement(Host));

  return { form: held.form, sent };
}

/* Renders the field over `due`, runs `next` on it, and gives back the picker after it and what is sent. */
async function run(due, next) {
  const { form, sent } = makeForm(due);

  act = next;
  seen = [];

  renderToString(
    createElement(DateTimeField, { field: form.field('due'), label: 'Due', locale: 'en-US' }),
  );

  await form.submitForm();

  return { after: seen[1], sent };
}

test('a time half typed in a DateTimeField is refused, a whole one is not', async () => {
  const half = await run(null, () => leave(['09', '', '']));
  const whole = await run(null, () => leave(['09', '45', 'AM']));

  assert.equal(half.after.timeIncomplete, true);
  assert.equal(whole.after.timeIncomplete, false);
});

test("Clear in a DateTimeField's calendar empties the time that waits for its day", async () => {
  const { after, sent } = await run(null, ({ setTime }) => {
    setTime('09:45', { reason: 'input-change' });
    pressClear();
  });

  assert.equal(after.time, null);
  assert.deepEqual(sent, [null]);
});

test("Clear in a DateTimeField's calendar drops the refusal of a time half typed", async () => {
  const { after } = await run(null, () => {
    leave(['09', '', '']);
    pressClear();
  });

  assert.equal(after.timeIncomplete, false);
});

test("Clear in a DateTimeField's calendar sends no moment", async () => {
  const { sent } = await run('2026-11-20T09:45', pressClear);

  assert.deepEqual(sent, [null]);
});
