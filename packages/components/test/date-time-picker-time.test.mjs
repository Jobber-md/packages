import assert from 'node:assert/strict';
import { test } from 'node:test';

import { partState } from '@ui-sdk/core/renderer';
import { usePart } from '@ui-sdk/react/primitive';
import { Children, cloneElement, createElement, isValidElement } from 'react';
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

// ui-sdk asks whether a part's element is one, to write its text itself: here none is.
globalThis.HTMLInputElement ??= class {};

/* What React hands a handler: its own event over the browser's, both with the same target. */
function reactEvent(type, { target, relatedTarget = null, key } = {}) {
  const nativeEvent = new Event(type, { cancelable: type !== 'focusout' });

  Object.defineProperty(nativeEvent, 'target', { value: target });
  Object.defineProperty(nativeEvent, 'relatedTarget', { value: relatedTarget });
  Object.defineProperty(nativeEvent, 'key', { value: key });

  return {
    type,
    nativeEvent,
    target,
    currentTarget: target,
    relatedTarget,
    key,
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
  const parts = [];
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
      // ui-sdk takes a key only in a part that has its element, which React would hand its ref.
      backspace(index) {
        const element = new EventTarget();

        parts[index].ref(element);
        parts[index].onKeyDown(reactEvent('keydown', { target: element, key: 'Backspace' }));
      },
      leave: (inputs, relatedTarget) =>
        time.onBlur?.(reactEvent('focusout', { target: inputs[0], relatedTarget })),
      // Whether the browser goes on to send the form around it.
      enter(inputs) {
        const event = reactEvent('keydown', { target: inputs[0], key: 'Enter' });

        time.onKeyDown?.(event);

        return !event.isDefaultPrevented();
      },
      clear: () => clear.onClick(reactEvent('click')),
    });

    return null;
  };

  // The hour, the minutes and AM/PM, wherever ui-sdk puts them, with the props of their inputs.
  const withParts = (children) =>
    Children.map(children, (child) => {
      if (!isValidElement(child)) {
        return child;
      }

      // The `:` between them is no part.
      if (child.props.segment?.type === 'literal') {
        return child;
      }

      if (!child.props.segment) {
        return child.props.children
          ? cloneElement(child, undefined, withParts(child.props.children))
          : child;
      }

      return cloneElement(child, {
        render: (given) => {
          parts.push(given);

          return createElement('input', given);
        },
      });
    });

  const renderTime = ({ children, ...given }) => {
    time = given;

    return createElement('div', null, withParts(children));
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

test('Enter in a time half typed refuses it and sends no form, a whole or an empty one lets it', () => {
  for (const { shown, refused } of [
    { shown: ['09', '', ''], refused: true },
    { shown: ['09', '45', 'AM'], refused: false },
    { shown: ['', '', ''], refused: false },
  ]) {
    let sends;

    const { after } = run({}, ({ enter }) => {
      sends = enter(segments(shown, ''));
    });

    assert.equal(after.timeIncomplete, refused);
    assert.equal(sends, !refused);
  }
});

test('Enter in a time with a part emptied over a day refuses it, as leaving it does', () => {
  let sends;

  const { after, values } = run({ defaultValue: '2026-11-20T09:45' }, ({ backspace, enter }) => {
    backspace(1);
    sends = enter(segments(['09', '', 'AM'], ''));
  });

  assert.deepEqual(values, []);
  assert.equal(after.timeIncomplete, true);
  assert.equal(sends, false);
});

test('an empty time is refused only with a day to keep it for', () => {
  for (const { defaultValue, refused } of [
    { defaultValue: null, refused: false },
    { defaultValue: '2026-11-20T09:45', refused: true },
  ]) {
    const { after } = run({ defaultValue }, ({ backspace, leave }) => {
      if (defaultValue) {
        backspace(0);
      }

      leave(segments(['', '', ''], ''));
    });

    assert.equal(after.timeIncomplete, refused);
  }
});

test('a day chosen after a time half typed leaves it as it is, still refused', () => {
  const values = [];
  const picker = dateTimePicker({
    defaultTime: '08:00',
    onValueChange: (value) => values.push(value),
  });
  const refused = () => partState(picker.part('root', {}), {}, picker.get()).timeIncomplete;

  picker.api.left(2, 3);
  assert.equal(refused(), true);

  const { inputKey } = picker.get();

  picker.api.dayChanged('2026-11-20', { reason: 'item-press' });
  // The day is taken, while the time's input is given nothing over the half it holds.
  assert.equal(picker.get().value, '2026-11-20T08:00');
  assert.equal(picker.api.time(), null);
  assert.equal(picker.get().inputKey, inputKey);
  assert.equal(refused(), true);

  picker.api.timeChanged('09:45', { reason: 'input-change' });
  assert.equal(refused(), false);
  assert.deepEqual(values, ['2026-11-20T08:00', '2026-11-20T09:45']);
});

test('a day chosen beside an empty time brings the default one', () => {
  const picker = dateTimePicker({ defaultTime: '08:00' });

  picker.api.left(3, 3);
  picker.api.dayChanged('2026-11-20', { reason: 'item-press' });

  assert.equal(picker.api.time(), '08:00');
  assert.equal(partState(picker.part('root', {}), {}, picker.get()).timeIncomplete, false);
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

test('Backspace in a part over a day empties it, and the time is refused once it is left', () => {
  for (const part of [0, 1, 2]) {
    const shown = ['09', '45', 'AM'].with(part, '');

    for (const left of [false, true]) {
      const { after, values } = run(
        { defaultValue: '2026-11-20T09:45' },
        ({ backspace, leave }) => {
          backspace(part);

          if (left) {
            leave(segments(shown, ''));
          }
        },
      );

      // The value stays, while ui-sdk's time input gets none: over a whole one it shows no empty part.
      assert.deepEqual(values, []);
      assert.equal(after.value, '2026-11-20T09:45');
      assert.equal(after.time, null);
      assert.equal(after.timeIncomplete, left);
    }
  }
});

test('a part emptied with no day yet leaves no time waiting for one', () => {
  const picker = dateTimePicker({ defaultTime: '08:00' });
  const typed = { reason: 'input-change' };

  picker.api.timeChanged('09:45', typed);
  picker.api.timeChanged(null, typed);
  assert.equal(picker.api.time(), null);

  picker.api.dayChanged('2026-11-20', typed);
  assert.equal(picker.get().value, '2026-11-20T08:00');
});

/* A picker over a day with its time's AM/PM emptied and left, and what it shows. */
function emptied(options) {
  const picker = dateTimePicker({ defaultValue: '2026-11-20T09:45', ...options });

  picker.api.timeChanged(null, { reason: 'input-change' });
  picker.api.left(1, 3);

  return {
    picker,
    refused: () => partState(picker.part('root', {}), {}, picker.get()).timeIncomplete,
  };
}

test('a time made whole again is taken, also the same one', () => {
  const values = [];
  const { picker, refused } = emptied({ onValueChange: (value) => values.push(value) });

  assert.equal(refused(), true);

  picker.api.timeChanged('09:45', { reason: 'input-change' });
  assert.equal(picker.api.time(), '09:45');
  assert.equal(refused(), false);
  assert.deepEqual(values, []);

  picker.api.timeChanged(null, { reason: 'input-change' });
  picker.api.timeChanged('21:45', { reason: 'input-change' });
  assert.deepEqual(values, ['2026-11-20T21:45']);
});

test('a time refused before is not refused again while a part of it is emptied', () => {
  const { picker, refused } = emptied();

  picker.api.timeChanged('10:45', { reason: 'input-change' });
  picker.api.timeChanged(null, { reason: 'input-change' });
  assert.equal(refused(), false);

  picker.api.left(1, 3);
  assert.equal(refused(), true);
});

test('a new day over a time with a part empty leaves that time refused', () => {
  const { picker, refused } = emptied();

  picker.api.dayChanged('2026-11-21', { reason: 'item-press' });

  assert.equal(picker.get().value, '2026-11-21T09:45');
  assert.equal(picker.api.time(), null);
  assert.equal(refused(), true);
});

test('a day erased beside a time with a part empty leaves that time refused', () => {
  const { picker, refused } = emptied();

  picker.api.dayChanged(null, { reason: 'input-commit' });

  assert.equal(picker.get().value, null);
  assert.equal(picker.api.time(), null);
  assert.equal(refused(), true);
});

test('Clear empties a time with a part empty and drops its refusal', () => {
  const { picker, refused } = emptied();

  picker.api.dayChanged(null, { reason: 'clear-press' });
  picker.api.cleared();

  assert.equal(picker.api.time(), null);
  assert.equal(refused(), false);
});

/* A picker whose app holds the value: `give` is the app's own change, without the picker's asking. */
function controlled(value) {
  const options = (next) => ({ value: next, onValueChange: give });
  const picker = dateTimePicker(options(value));

  function give(next) {
    picker.setOptions(options(next));
  }

  return { picker, give };
}

test('a value the app empties takes the typed time with it', () => {
  const { picker, give } = controlled('2026-11-20T09:30');

  picker.api.timeChanged('09:45', { reason: 'input-change' });
  assert.equal(picker.get().value, '2026-11-20T09:45');

  const { inputKey } = picker.get();

  give(null);
  assert.equal(picker.api.time(), null);
  // What ui-sdk's time input holds itself, a time with a part empty, goes too.
  assert.notEqual(picker.get().inputKey, inputKey);
});

test('a value the app sets shows its time over one with a part empty', () => {
  const { picker, give } = controlled('2026-11-20T09:45');

  picker.api.timeChanged(null, { reason: 'input-change' });
  assert.equal(picker.api.time(), null);

  give('2026-12-01T08:00');
  assert.equal(picker.api.time(), '08:00');
});

test('a typed time still waits when the person erases the day', () => {
  const { picker } = controlled(null);

  picker.api.timeChanged('09:45', { reason: 'input-change' });
  picker.api.dayChanged('2026-11-20', { reason: 'input-commit' });
  picker.api.dayChanged(null, { reason: 'input-commit' });

  assert.equal(picker.get().value, null);
  assert.equal(picker.api.time(), '09:45');
});
