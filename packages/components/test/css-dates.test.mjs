import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { CalendarSkeleton } from '../dist/components/calendar/calendar-skeleton.js';
import { Calendar } from '../dist/components/calendar/calendar.js';
import { DateInput, DateInputSegment } from '../dist/components/date-input/date-input.js';
import {
  DatePicker,
  DatePickerGroup,
  DatePickerInput,
  DatePickerTrigger,
} from '../dist/components/date-picker/date-picker.js';
import { DateRangePicker } from '../dist/components/date-range-picker/date-range-picker.js';
import { DateTimePicker } from '../dist/components/date-time-picker/date-time-picker.js';
import { TimeInput } from '../dist/components/time-input/time-input.js';

/*
 * The date components' looks are CSS keyed on their slots and on `data-size` (calendar.css …): the
 * axes reach the element as `data-*`, defaults too, the kit puts no class of its own on a part, and
 * a className is the app's alone.
 */

const render = (type, props, ...children) => renderToStaticMarkup(h(type, props, ...children));

const src = new URL('../src/', import.meta.url).pathname;

/** The attributes of the first element with the slot given, by name. */
function attributesOf(html, slot) {
  const start = html.search(new RegExp(`<[a-z0-9]+ [^>]*data-slot="${slot}"`));
  const tag = html.slice(start, html.indexOf('>', start));

  return Object.fromEntries(
    [...tag.matchAll(/ ([\w-]+)="([^"]*)"/g)].map(([, name, value]) => [name, value]),
  );
}

/** Every class in `html` but the ones given: the kit's own would show here. */
function classesBut(html, allowed) {
  return [...html.matchAll(/ class="([^"]*)"/g)]
    .flatMap(([, value]) => value.split(' '))
    .filter(
      (name) =>
        !allowed.some((allow) => (allow instanceof RegExp ? allow.test(name) : allow === name)),
    );
}

/** The slots a component's CSS selects, read from its file. */
async function slotsOf(file) {
  const css = await readFile(`${src}components/${file}`, 'utf8');

  return [...new Set([...css.matchAll(/\[data-slot='([^']+)'\]/g)].map(([, slot]) => slot))];
}

// A month and a value, so the calendar renders its grid on the server rather than its skeleton.
const month = { defaultMonth: '2026-11', defaultValue: '2026-11-12', today: '2026-11-03' };

test('Calendar: md by default, its size on the root, the className as it is', () => {
  assert.equal(attributesOf(render(Calendar, month), 'calendar')['data-size'], 'md');

  const root = attributesOf(
    render(Calendar, { ...month, size: 'lg', className: 'shadow-sm' }),
    'calendar',
  );

  assert.equal(root['data-size'], 'lg');
  assert.equal(root.class, 'shadow-sm');
});

test("Calendar: no class of the kit on its parts; the kit's wrappers take slots", () => {
  const html = render(Calendar, { ...month, marked: ['2026-11-20'] });

  // The heading is for screen readers alone; the icons keep lucide's own classes.
  assert.deepEqual(classesBut(html, ['sr-only', 'lucide', /^lucide-/]), []);

  for (const slot of [
    'calendar-months',
    'calendar-nav',
    'calendar-month',
    'calendar-caption',
    'calendar-dropdown',
    'calendar-dropdown-label',
    'calendar-day-label',
  ]) {
    assert.match(html, new RegExp(`data-slot="${slot}"`), slot);
  }

  assert.match(html, /data-marked=""/);
});

test("Calendar: its caption's label when asked, rather than the selects", () => {
  const html = render(Calendar, { ...month, caption: 'label' });

  assert.match(html, /data-slot="calendar-caption-label"/);
  assert.doesNotMatch(html, /data-slot="calendar-dropdown"/);
});

test('Calendar: every slot calendar.css selects is one a calendar renders', async () => {
  const html =
    render(Calendar, month) +
    render(Calendar, { ...month, caption: 'label' }) +
    render(CalendarSkeleton);
  // A date picker's popup draws the same months under its own root: its tests are the picker's.
  const pickers = [
    'date-picker-calendar',
    'date-range-picker-calendar',
    'date-time-picker-calendar',
  ];

  for (const slot of await slotsOf('calendar/calendar.css')) {
    if (!pickers.includes(slot)) {
      assert.match(html, new RegExp(`data-slot="${slot}"`), slot);
    }
  }
});

test('CalendarSkeleton: a month at md by default, its size, the className as it is', () => {
  assert.deepEqual(
    attributesOf(render(CalendarSkeleton, { className: 'mx-auto' }), 'calendar-skeleton'),
    {
      'data-slot': 'calendar-skeleton',
      'data-surface': 'page',
      'aria-hidden': 'true',
      'data-size': 'md',
      class: 'mx-auto',
    },
  );
  assert.equal(
    attributesOf(render(CalendarSkeleton, { size: 'sm' }), 'calendar-skeleton')['data-size'],
    'sm',
  );
});

test('Calendar: six weeks in every month, its own weeks with fixedWeeks={false}', () => {
  // December 2026 has five weeks of its own, whichever day the week starts on.
  const december = { defaultMonth: '2026-12', today: '2026-12-03' };
  const weeks = (html) => html.match(/data-slot="calendar-week"/g).length;

  assert.equal(weeks(render(Calendar, december)), 6);
  assert.equal(weeks(render(Calendar, { ...december, fixedWeeks: false })), 5);
});

test('CalendarSkeleton: its months as a variable from two, none for one', () => {
  assert.equal(attributesOf(render(CalendarSkeleton, {}), 'calendar-skeleton').style, undefined);
  assert.equal(
    attributesOf(render(CalendarSkeleton, { months: 2 }), 'calendar-skeleton').style,
    '--ui-calendar-months:2',
  );
  assert.equal(
    attributesOf(render(Calendar, { months: 2 }), 'calendar-skeleton').style,
    '--ui-calendar-months:2',
  );
});

test('Calendar: a skeleton of the same size while only the browser knows the month', () => {
  const html = render(Calendar, { size: 'lg', className: 'mx-auto' });

  assert.equal(attributesOf(html, 'calendar-skeleton')['data-size'], 'lg');
  assert.equal(attributesOf(html, 'calendar-skeleton').class, 'mx-auto');
});

test('DateInput and TimeInput: md by default, their size on the box, the className as it is', () => {
  for (const [Input, slot, value] of [
    [DateInput, 'date-input', '2026-11-12'],
    [TimeInput, 'time-input', '09:30'],
  ]) {
    assert.equal(
      attributesOf(render(Input, { defaultValue: value, locale: 'en-GB' }), slot)['data-size'],
      'md',
    );

    const box = attributesOf(
      render(Input, { defaultValue: value, locale: 'en-GB', size: 'xl', className: 'w-40' }),
      slot,
    );

    assert.equal(box['data-size'], 'xl');
    assert.equal(box.class, 'w-40');
  }
});

test('DateInput and TimeInput: no class of the kit on the box or its parts', () => {
  const html =
    render(DateInput, { defaultValue: '2026-11-12', locale: 'en-GB' }) +
    render(TimeInput, { defaultValue: '09:30', locale: 'en-US' });

  assert.match(html, /data-slot="date-input-segment"/);
  assert.match(html, /data-slot="time-input-segment"/);
  assert.doesNotMatch(html, / class="/);
});

test('DateInput: a segment takes the className as it is', () => {
  const html = render(DateInput, {
    defaultValue: '2026-11-12',
    locale: 'en-GB',
    children: ({ segments }) =>
      segments.map((segment) =>
        h(DateInputSegment, { key: segment.key, segment, className: 'w-12' }),
      ),
  });

  assert.equal(attributesOf(html, 'date-input-segment').class, 'w-12');
});

test("a DateTimePicker's time, ui-sdk's time input too, is left out of TimeInput's look", async () => {
  const outside = `:not(:where([data-slot='date-time-picker-group'] *))`;

  for (const file of ['components/date-input/date-input.css', 'styles/utilities/control.css']) {
    const css = await readFile(`${src}${file}`, 'utf8');

    for (const slot of ['time-input', 'time-input-segment']) {
      const [, ...after] = css.split(`[data-slot='${slot}']`);

      assert.ok(after.length > 0, `${file} styles ${slot}`);

      for (const rest of after) {
        assert.ok(rest.startsWith(outside), `${file}: ${slot} outside a picker`);
      }
    }
  }
});

test('DatePicker: its box md by default, its size on the box, no class of the kit', () => {
  const html = render(DatePicker, { defaultValue: '2026-11-12', locale: 'en-GB' });

  assert.equal(attributesOf(html, 'date-picker-group')['data-size'], 'md');
  assert.equal(
    attributesOf(
      render(DatePicker, { defaultValue: '2026-11-12', size: 'lg' }),
      'date-picker-group',
    )['data-size'],
    'lg',
  );
  assert.deepEqual(classesBut(html, ['sr-only', 'lucide', /^lucide-/]), []);
});

test("DatePicker's parts: the className as it is", () => {
  const html = render(
    DatePicker,
    { defaultValue: '2026-11-12', locale: 'en-GB', className: 'root-x' },
    h(
      DatePickerGroup,
      { className: 'group-x' },
      h(DatePickerInput, { className: 'input-x' }),
      h(DatePickerTrigger, { className: 'trigger-x' }),
    ),
  );

  assert.equal(attributesOf(html, 'date-picker').class, 'root-x');
  assert.equal(attributesOf(html, 'date-picker-group').class, 'group-x');
  assert.equal(attributesOf(html, 'date-picker-input').class, 'input-x');
  assert.equal(attributesOf(html, 'date-picker-trigger').class, 'trigger-x');
});

test("DateRangePicker: its fields' box and dash by slot; its one button an outline button of its own slot", () => {
  const fields = render(DateRangePicker, {
    defaultValue: { start: '2026-11-02', end: '2026-11-06' },
    locale: 'en-GB',
  });

  assert.equal(attributesOf(fields, 'date-range-picker-group')['data-size'], 'md');
  assert.match(fields, /data-slot="date-range-picker-dash"/);
  assert.deepEqual(classesBut(fields, ['sr-only', 'lucide', /^lucide-/]), []);

  const button = render(DateRangePicker, { trigger: 'button', size: 'sm', locale: 'en-GB' });
  const attributes = attributesOf(button, 'date-range-picker-button');

  assert.equal(attributes['data-variant'], 'outline');
  assert.equal(attributes['data-tone'], 'neutral');
  assert.equal(attributes['data-size'], 'sm');
  assert.equal(attributes['data-placeholder'], '');
  assert.match(button, /data-slot="date-range-picker-button-text"/);
  assert.doesNotMatch(button, /data-slot="date-picker-trigger"/);
  assert.deepEqual(classesBut(button, ['sr-only', 'lucide', /^lucide-/]), []);
});

test("DateTimePicker: the time keeps ui-sdk's time-input slot, in a Field of a slot of its own", () => {
  const html = render(DateTimePicker, { defaultValue: '2026-11-12T09:30', locale: 'en-GB' });

  assert.equal(attributesOf(html, 'date-time-picker-group')['data-size'], 'md');
  assert.match(
    html,
    /data-slot="date-time-picker-time-field"[^>]*>(<[^>]*>)*?<div [^>]*data-slot="time-input"/,
  );
  assert.match(html, /data-slot="time-input-segment"/);
  assert.deepEqual(classesBut(html, ['sr-only', 'lucide', /^lucide-/]), []);
});
