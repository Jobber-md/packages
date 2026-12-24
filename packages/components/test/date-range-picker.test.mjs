import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { DatePickerTrigger } from '../dist/components/date-picker/index.js';
import {
  boundOf,
  changeIsDraft,
  fromHeadlessValue,
  toHeadlessValue,
  valueForBound,
} from '../dist/components/date-range-picker/date-range-picker-value.js';
import { DateRangePicker } from '../dist/components/date-range-picker/date-range-picker.js';

const week = { start: '2026-11-03', end: '2026-11-09' };

/* The picker as the server renders it, open, so its popup is in the markup. */
const render = (props) =>
  renderToStaticMarkup(
    createElement(DateRangePicker, { defaultOpen: true, locale: 'en-GB', ...props }),
  );

const footer = (html) => html.match(/data-slot="date-picker-footer"[\s\S]*$/)?.[0] ?? '';

test('with `commit="apply"` a day or a preset pressed in the open popup is only the draft', () => {
  assert.equal(changeIsDraft('item-press', true), true);
  assert.equal(changeIsDraft('preset-press', true), true);
});

test('what changes the value from outside the calendar does so at once', () => {
  for (const reason of ['input-commit', 'clear-press', 'reset', 'restore', 'imperative']) {
    assert.equal(changeIsDraft(reason, true), false, reason);
  }

  // A day pressed while the popup is closed (a controller's, say) is no draft either.
  assert.equal(changeIsDraft('item-press', false), false);
});

test('`commit="apply"` draws the draft, Cancel and Apply under the calendar', () => {
  const html = footer(render({ commit: 'apply', defaultValue: week }));

  assert.match(html, /data-slot="date-range-picker-draft" aria-live="polite" aria-atomic="true"/);
  assert.match(html, />3 Nov 2026 – 9 Nov 2026</);
  assert.match(html, />Cancel</);
  assert.match(html, />Apply</);
  // Cancel before Apply, so Tab reaches the main action last, beside the popup's end.
  assert.ok(html.indexOf('>Cancel<') < html.indexOf('>Apply<'));
});

test('the texts of Apply and Cancel are props', () => {
  const html = footer(render({ commit: 'apply', applyText: 'Anwenden', cancelText: 'Abbrechen' }));

  assert.match(html, />Anwenden</);
  assert.match(html, />Abbrechen</);
  assert.doesNotMatch(html, />Apply<|>Cancel</);
});

test('Clear stays beside them, before Cancel', () => {
  const html = footer(render({ commit: 'apply', clearable: true }));

  assert.ok(html.indexOf('>Clear<') < html.indexOf('>Cancel<'));
});

test('by default the second click commits: no draft, no Apply', () => {
  const html = render({ defaultValue: week });

  assert.doesNotMatch(html, /date-range-picker-draft|>Apply<|>Cancel</);
});

test('the calendar button is named by the value, as ui-sdk names it', () => {
  const html = render({ commit: 'apply', defaultValue: week });

  assert.match(
    html,
    /aria-label="Choose dates, Tuesday, 3 November 2026 to Monday, 9 November 2026"/,
  );
});

const periods = [
  { label: 'Onboarding week', value: { start: '2026-11-16', end: '2026-11-20' } },
  { label: 'November 2026', value: { start: '2026-11-01', end: '2026-11-30' } },
];

/* The button the picker draws with `trigger="button"`, closed. */
const button = (props) => {
  const html = renderToStaticMarkup(
    createElement(DateRangePicker, { trigger: 'button', locale: 'en-GB', ...props }),
  );

  return (
    html.match(/<button[^>]*data-slot="date-range-picker-button"[\s\S]*?<\/button>/)?.[0] ?? ''
  );
};

test('the button trigger draws no fields, and says "Any date" while nothing is chosen', () => {
  const html = renderToStaticMarkup(
    createElement(DateRangePicker, { trigger: 'button', locale: 'en-GB' }),
  );

  assert.doesNotMatch(html, /date-picker-input/);
  assert.match(button({}), />Any date</);
  assert.match(button({}), /aria-label="Choose dates"/);
  assert.match(button({}), /data-placeholder=""/);
  assert.match(button({ placeholder: 'Alle Daten' }), />Alle Daten</);
});

test("it shows the range in the locale's short way of writing one", () => {
  const html = button({ defaultValue: week });

  assert.match(html, />3–9 Nov 2026<|>3 – 9 Nov 2026</);
  assert.match(html, /aria-label="Choose dates, 3( – |–)9 Nov 2026"/);
  assert.doesNotMatch(html, / data-placeholder=""/);
  assert.match(button({ defaultValue: week, locale: 'en-US' }), />Nov 3( – |–)9, 2026</);
});

test("it names a range by the root's preset it equals", () => {
  const html = button({ presets: periods, defaultValue: periods[0].value });

  assert.match(html, />Onboarding week</);
  assert.match(html, /aria-label="Choose dates, Onboarding week"/);
});

test('the button commits on Apply unless `commit` says otherwise, and draws the presets', () => {
  const open = (props) =>
    renderToStaticMarkup(
      createElement(DateRangePicker, {
        trigger: 'button',
        defaultOpen: true,
        locale: 'en-GB',
        ...props,
      }),
    );

  assert.match(open({}), />Apply</);
  assert.doesNotMatch(open({ commit: 'select' }), />Apply</);

  const html = open({ presets: periods, presetsLabel: 'Periods' });

  assert.match(html, /<fieldset data-slot="date-range-picker-presets"[^>]* aria-label="Periods"/);
  assert.match(html, />November 2026</);
});

const from16 = { start: '2026-11-16', end: null };
const until20 = { start: null, end: '2026-11-20' };

test('a value has the bound of its open end', () => {
  assert.equal(boundOf(from16), 'from');
  assert.equal(boundOf(until20), 'until');
  assert.equal(boundOf(week), 'between');
  assert.equal(boundOf(null), 'between');
});

test('ui-sdk holds a range in range mode and an open end as its one day', () => {
  assert.deepEqual(toHeadlessValue(week, 'between'), ['2026-11-03', '2026-11-09']);
  assert.equal(toHeadlessValue(from16, 'from'), '2026-11-16');
  assert.equal(toHeadlessValue(until20, 'until'), '2026-11-20');
  // An open value can't show as both ends.
  assert.equal(toHeadlessValue(from16, 'between'), null);

  assert.deepEqual(fromHeadlessValue('2026-11-16', 'from'), from16);
  assert.deepEqual(fromHeadlessValue('2026-11-20', 'until'), until20);
  assert.deepEqual(fromHeadlessValue(['2026-11-03', '2026-11-09'], 'between'), week);
  assert.equal(fromHeadlessValue(null, 'from'), null);
});

test('turning the switch keeps the day it can', () => {
  assert.deepEqual(valueForBound(week, 'from'), { start: '2026-11-03', end: null });
  assert.deepEqual(valueForBound(week, 'until'), { start: null, end: '2026-11-09' });
  assert.deepEqual(valueForBound(from16, 'until'), { start: null, end: '2026-11-16' });
  assert.equal(valueForBound(from16, 'between'), null);
  assert.deepEqual(valueForBound(week, 'between'), week);
});

test('the button says an open end with `openRangeText`', () => {
  assert.match(button({ openEnd: true, defaultValue: from16 }), />From 16 Nov 2026</);
  assert.match(button({ openEnd: true, defaultValue: until20 }), />Until 20 Nov 2026</);
  assert.match(
    button({ openEnd: true, defaultValue: from16 }),
    /aria-label="Choose dates, From 16 Nov 2026"/,
  );

  const german = (bound, date) => (bound === 'from' ? `Ab ${date}` : `Bis ${date}`);

  assert.match(
    button({ openEnd: true, defaultValue: from16, openRangeText: german, locale: 'de' }),
    />Ab 16\.11\.2026</,
  );
});

test("`openEnd` draws the switch over the calendar, on the value's bound", () => {
  const open = (props) =>
    renderToStaticMarkup(
      createElement(DateRangePicker, {
        trigger: 'button',
        openEnd: true,
        defaultOpen: true,
        locale: 'en-GB',
        ...props,
      }),
    );

  const html = open({ defaultValue: from16 });

  assert.match(html, /data-slot="date-range-picker-bounds"/);
  assert.match(
    html,
    /role="radiogroup"[^>]*aria-label="Range"|aria-label="Range"[^>]*role="radiogroup"/,
  );
  assert.match(html, />Between<[\s\S]*>From<[\s\S]*>Until</);
  // The calendar picks one day: ui-sdk's single mode.
  assert.match(html, /data-mode="single"/);
  assert.match(html, />From 16 Nov 2026</);

  assert.match(open({ defaultValue: week }), /data-mode="range"/);
  assert.match(
    open({ boundLabels: { group: 'Zeitraum', between: 'Zwischen' } }),
    /aria-label="Zeitraum"[\s\S]*>Zwischen</,
  );
});

test('the fields draw no switch: they show both ends', () => {
  const html = renderToStaticMarkup(
    createElement(DateRangePicker, { openEnd: true, defaultOpen: true, locale: 'en-GB' }),
  );

  assert.doesNotMatch(html, /date-range-picker-bounds/);
});

test('the calendar button and the popup are named in the words `chooseText` gives', () => {
  const chooseText = (dates) => (dates === null ? 'Zeitraum wählen' : `Zeitraum wählen, ${dates}`);
  const fields = render({ defaultValue: week, chooseText });

  // The whole dates on the button, none on the popup, whose calendar shows them.
  assert.match(
    fields,
    /aria-label="Zeitraum wählen, Tuesday, 3 November 2026 – Monday, 9 November 2026"/,
  );
  assert.match(fields, /aria-label="Zeitraum wählen"/);
  assert.doesNotMatch(fields, /Choose dates/);

  const filter = render({ defaultValue: week, trigger: 'button', chooseText });

  assert.match(filter, /aria-label="Zeitraum wählen, 3 – 9 Nov 2026"/);
  assert.doesNotMatch(filter, /Choose dates/);
});

test('without `chooseText` the names stay English, and an `aria-label` wins over it', () => {
  assert.match(
    render({ defaultValue: week }),
    /aria-label="Choose dates, Tuesday, 3 November 2026 to Monday, 9 November 2026"/,
  );

  const html = render({
    defaultValue: week,
    chooseText: () => 'Zeitraum wählen',
    children: createElement(DatePickerTrigger, { 'aria-label': 'Open' }),
  });

  assert.match(html, /aria-label="Open"/);
  assert.doesNotMatch(html, /Zeitraum/);
});
