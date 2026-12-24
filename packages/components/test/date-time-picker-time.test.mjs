import assert from 'node:assert/strict';
import { test } from 'node:test';

import { partState } from '@ui-sdk/core/renderer';
import { usePart } from '@ui-sdk/react/primitive';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import {
  DatePickerClear,
  DatePickerContent,
  DatePickerGroup,
  DatePickerInput,
} from '../dist/components/date-picker/index.js';
import { dateTimePicker } from '../dist/components/date-time-picker/date-time-picker.primitive.js';
import { DateTimePicker, DateTimePickerTime } from '../dist/components/date-time-picker/index.js';

/*
 * The time of a DateTimePicker, run without a DOM: the picker is rendered as the server does, the
 * props the time and Clear gave their elements are kept, and a part after them calls the handlers
 * React would. What comes after that part shows the picker as it is then.
 */

/* What React hands a handler: its own event over the browser's, both with the same target. */
function reactEvent(type, { target, relatedTarget = null } = {}) {
  const nativeEvent = new Event(type, { cancelable: type === 'click' });

  Object.defineProperty(nativeEvent, 'target', { value: target });
  Object.defineProperty(nativeEvent, 'relatedTarget', { value: relatedTarget });

  return {
    type,
    nativeEvent,
    target,
    currentTarget: target,
    relatedTarget,
    preventDefault: () => nativeEvent.preventDefault(),
    isDefaultPrevented: () => nativeEvent.defaultPrevented,
  };
}

/*
 * The time's inputs as they stand in the page, with ui-sdk's hidden one after them: `hidden` is
 * what it holds, which is behind the segments until React renders them again.
 */
function segments(values, hidden) {
  const inputs = [
    ...values.map((value) => ({ type: 'text', value })),
    { type: 'hidden', value: hidden },
  ];

  const root = {
    querySelectorAll: () => inputs,
    contains: (node) => inputs.includes(node),
  };

  for (const input of inputs) {
    input.closest = () => root;
  }

  return inputs;
}

/* Renders a picker, runs `act` on its parts, and gives back what the picker holds before and after. */
function run(props, act) {
  const values = [];
  const seen = [];
  let time;
  let clear;

  const Probe = () => {
    let state;

    const root = usePart(
      dateTimePicker,
      'root',
      {},
      {
        render: (_attrs, { value, timeIncomplete }) => {
          state = { ...state, value, timeIncomplete };

          return null;
        },
      },
    );

    const part = usePart(
      dateTimePicker,
      'time',
      {},
      {
        render: (_attrs, { time: shown, setTime, inputKey }) => {
          state = { ...state, time: shown, setTime, inputKey };

          return null;
        },
      },
    );

    seen.push(state);

    return [root, part];
  };

  const Act = () => {
    act({
      setTime: (next) => seen[0].setTime(next, { reason: 'input-change' }),
      leave: (inputs, relatedTarget) =>
        time.onBlur?.(reactEvent('focusout', { target: inputs[0], relatedTarget })),
      clear: () => clear.onClick(reactEvent('click')),
    });

    return null;
  };

  const renderTime = ({ children, ...given }) => {
    time = given;

    return createElement('div', null, children);
  };

  const renderClear = (given) => {
    clear = given;

    return createElement('button', given);
  };

  renderToStaticMarkup(
    createElement(
      DateTimePicker,
      {
        locale: 'en-US',
        defaultOpen: true,
        onValueChange: (value) => values.push(value),
        ...props,
      },
      createElement(
        DatePickerGroup,
        null,
        createElement(DatePickerInput),
        createElement(DateTimePickerTime, { render: renderTime }),
      ),
      createElement(
        DatePickerContent,
        null,
        createElement(DatePickerClear, { render: renderClear }),
      ),
      createElement(Probe, { key: 'before' }),
      createElement(Act),
      createElement(Probe, { key: 'after' }),
    ),
  );

  const [before, after] = seen;

  return { before, after, values };
}

test('a time half typed is refused when the focus leaves it', () => {
  const { after } = run({}, ({ leave }) => leave(segments(['09', '', ''], '')));

  assert.equal(after.timeIncomplete, true);
});

test('a time half typed is not refused while the focus goes from one of its parts to another', () => {
  const inputs = segments(['09', '', ''], '');
  const { after } = run({}, ({ leave }) => leave(inputs, inputs[1]));

  assert.equal(after.timeIncomplete, false);
});

test("a whole time with no day yet is not refused, whatever ui-sdk's hidden input holds", () => {
  const { after } = run({}, ({ leave }) => leave(segments(['09', '45', 'AM'], '')));

  assert.equal(after.timeIncomplete, false);
});

test('an empty time is refused only with a day to keep it for', () => {
  for (const { defaultValue, refused } of [
    { defaultValue: null, refused: false },
    { defaultValue: '2026-11-20T09:45', refused: true },
  ]) {
    const { after } = run({ defaultValue }, ({ leave }) => leave(segments(['', '', ''], '')));

    assert.equal(after.timeIncomplete, refused);
  }
});

test('a day chosen after a time half typed brings a whole one, so nothing is refused', () => {
  const picker = dateTimePicker({ defaultTime: '08:00' });
  const refused = () => partState(picker.part('root', {}), {}, picker.get()).timeIncomplete;

  picker.api.left(2, 3);
  assert.equal(refused(), true);

  picker.api.dayChanged('2026-11-20', { reason: 'item-press' });
  assert.equal(picker.get().value, '2026-11-20T08:00');
  assert.equal(refused(), false);
});

test('Clear empties the time with the day', () => {
  const { after, values } = run({ defaultValue: '2026-11-20T09:30' }, ({ setTime, clear }) => {
    setTime('09:45');
    clear();
  });

  assert.deepEqual(values, ['2026-11-20T09:45', null]);
  assert.equal(after.value, null);
  assert.equal(after.time, null);
});

test('Clear empties a time that waits for its day', () => {
  const { after, values } = run({}, ({ setTime, clear }) => {
    setTime('09:45');
    clear();
  });

  assert.deepEqual(values, []);
  assert.equal(after.time, null);
});

test('Clear empties a time half typed and drops its refusal', () => {
  const { before, after, values } = run({}, ({ leave, clear }) => {
    leave(segments(['09', '', ''], ''));
    clear();
  });

  assert.deepEqual(values, []);
  assert.equal(after.timeIncomplete, false);
  // ui-sdk's time input holds the half itself, so a new one takes its place.
  assert.notEqual(after.inputKey, before.inputKey);
});

test('a time typed before the day waits for it, and a new day keeps the time', () => {
  const picker = dateTimePicker({ defaultTime: '08:00' });
  const typed = { reason: 'input-change' };

  picker.api.timeChanged('09:45', typed);
  assert.equal(picker.get().value, null);

  picker.api.dayChanged('2026-11-20', typed);
  assert.equal(picker.get().value, '2026-11-20T09:45');

  picker.api.dayChanged('2026-11-21', typed);
  assert.equal(picker.get().value, '2026-11-21T09:45');
});
