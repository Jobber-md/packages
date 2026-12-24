import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import {
  DatePicker,
  DatePickerGroup,
  DatePickerInput,
} from '../dist/components/date-picker/index.js';
import {
  DateRangePicker,
  DateRangePickerPreset,
} from '../dist/components/date-range-picker/index.js';
import { DateTimePicker } from '../dist/components/date-time-picker/index.js';

/*
 * The handlers of the pickers' parts, run without a DOM: each part is rendered as the server does, and
 * the props its element was given are kept, so a test calls the handlers React would.
 */

const incomplete = 'Type the whole date, for example 12/31/2026.';

/*
 * What React hands a handler: its own event, which can always be prevented, over the browser's,
 * which can't when it isn't cancelable, as `focusout` isn't.
 */
function reactEvent(type, { cancelable, value, key }) {
  const nativeEvent = new Event(type, { cancelable });
  const target = { value };
  let prevented = false;

  Object.defineProperty(nativeEvent, 'target', { value: target });
  Object.defineProperty(nativeEvent, 'key', { value: key });

  return {
    type,
    key,
    nativeEvent,
    target,
    currentTarget: target,
    preventDefault() {
      prevented = true;
      nativeEvent.preventDefault();
    },
    isDefaultPrevented: () => prevented,
  };
}

/*
 * Leaves a field holding `value`, or presses Enter in it. The event says what becomes of the text:
 * ui-sdk, whose handler comes after the kit's, commits it unless the event was prevented.
 */
const leave = (input, value) => {
  const event = reactEvent('focusout', { cancelable: false, value });

  input.onBlur(event);

  return { refused: event.isDefaultPrevented() };
};

const enter = (input, value) => {
  const event = reactEvent('keydown', { cancelable: true, value, key: 'Enter' });

  input.onKeyDown(event);

  return { refused: event.isDefaultPrevented() };
};

/* A picker's fields with the errors it reported, `ends` saying which of them are a range's end. */
function fields(Picker, ends) {
  const inputs = [];
  const errors = [];

  const render = (props) => {
    inputs.push(props);

    return createElement('input', props);
  };

  renderToStaticMarkup(
    createElement(
      Picker,
      {
        locale: 'en-US',
        onErrorChange: (message) => errors.push(message),
      },
      createElement(
        DatePickerGroup,
        null,
        ends.map((end) => createElement(DatePickerInput, { key: String(end), end, render })),
      ),
    ),
  );

  return { inputs, errors };
}

test('half a date is refused when its field is left, so ui-sdk does not commit it', () => {
  const { inputs, errors } = fields(DatePicker, [false]);

  assert.deepEqual(leave(inputs[0], '11/2'), { refused: true });
  assert.deepEqual(errors, [incomplete]);

  assert.deepEqual(leave(inputs[0], '11/20/2026'), { refused: false });
  assert.deepEqual(errors, [incomplete, null]);
});

test('Enter checks the field it is pressed in, not the other end of the range', () => {
  const { inputs, errors } = fields(DateRangePicker, [false, true]);
  const [start, end] = inputs;

  assert.deepEqual(enter(start, '11/2'), { refused: true });
  assert.deepEqual(errors, [incomplete]);

  // A whole end leaves the start's refusal as it was.
  assert.deepEqual(enter(end, '11/20/2026'), { refused: false });
  assert.deepEqual(errors, [incomplete]);

  assert.deepEqual(enter(start, '11/16/2026'), { refused: false });
  assert.deepEqual(errors, [incomplete, null]);
});

test('a preset picks its own period while the calendar picks one end', () => {
  const buttons = [];
  const values = [];

  const presets = [
    { start: '2026-11-16', end: '2026-11-20' },
    { start: '2026-11-09', end: '2026-11-27' },
    { start: '2026-11-01', end: '2026-11-30' },
  ];

  // The part itself, its hooks run here, so the element it draws can be read.
  const Preset = (props) => {
    const element = DateRangePickerPreset(props);

    buttons.push(element.props);

    return element;
  };

  renderToStaticMarkup(
    createElement(
      DateRangePicker,
      {
        locale: 'en-US',
        openEnd: true,
        commit: 'select',
        defaultValue: { start: '2026-11-16', end: null },
        onValueChange: (value) => values.push(value),
      },
      presets.map((value) => createElement(Preset, { key: value.start, value }, value.start)),
    ),
  );

  for (const button of buttons) {
    assert.ok(!button.disabled);
  }

  // Not the first one: parts that ui-sdk takes for one hold the first's period. A press turns the
  // calendar back to both ends, where presets are ui-sdk's own, so there is one press to check.
  buttons[1].onClick(reactEvent('click', { cancelable: true }));

  assert.deepEqual(values, [presets[1]]);
});

for (const { name, Picker, value } of [
  { name: 'DatePicker', Picker: DatePicker, value: '2026-11-20' },
  { name: 'DateTimePicker', Picker: DateTimePicker, value: '2026-11-20T09:30' },
]) {
  test(`${name}'s calendar button is named by the day, in English or in \`chooseText\`'s words`, () => {
    const show = (props) =>
      renderToStaticMarkup(createElement(Picker, { locale: 'en-GB', defaultOpen: true, ...props }));

    assert.match(show({ value }), /aria-label="Choose date, Friday, 20 November 2026"/);
    assert.match(show({ value: null }), /aria-label="Choose date"/);

    const chooseText = (date) => (date === null ? 'Datum wählen' : `Datum wählen, ${date}`);
    const german = show({ value, locale: 'de', chooseText });

    assert.match(german, /aria-label="Datum wählen, Freitag, 20\. November 2026"/);
    // The popup, whose calendar shows the day.
    assert.match(german, /aria-label="Datum wählen"/);
    assert.doesNotMatch(german, /Choose date/);
    assert.doesNotMatch(show({ value: null, locale: 'de', chooseText }), /Choose date|wählen,/);
  });
}
