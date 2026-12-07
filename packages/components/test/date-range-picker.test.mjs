import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import {
  applyDetails,
  changeIsDraft,
} from '../dist/components/date-range-picker/date-range-picker.core.js';
import { DateRangePicker } from '../dist/components/date-range-picker/date-range-picker.js';

const week = { start: '2026-11-03', end: '2026-11-09' };

/* The picker as the server renders it, open, so its popup is in the markup. */
const render = (props) =>
  renderToStaticMarkup(
    createElement(DateRangePicker, { defaultOpen: true, locale: 'en-GB', ...props }),
  );

const footer = (html) => html.match(/data-slot="date-range-picker-footer"[\s\S]*$/)?.[0] ?? '';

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

test("Apply's details say why and how, and `cancel()` is seen", () => {
  const details = applyDetails({ detail: 1, pointerType: 'mouse' });

  assert.equal(details.reason, 'apply-press');
  assert.equal(details.source, 'mouse');
  assert.equal(details.canceled, false);

  details.cancel();

  assert.equal(details.canceled, true);
  // A click with no pointer behind it is a key's (Enter or Space on the button).
  assert.equal(applyDetails({ detail: 0, pointerType: '' }).source, 'keyboard');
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

test('the calendar button is named by the value', () => {
  const html = render({ commit: 'apply', defaultValue: week });

  assert.match(html, /aria-label="Choose dates, 3 Nov 2026 – 9 Nov 2026"/);
});
