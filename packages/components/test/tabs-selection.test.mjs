import assert from 'node:assert/strict';
import { test } from 'node:test';

import { stopAmong, valueAmong } from '../dist/components/tabs/tabs-selection.js';

/*
 * Tabs whose selected one isn't in the list: some tab is always selected in its place, or at
 * least takes the Tab key, so the list can be reached by keyboard.
 */

const tab = (value, disabled = false) => ({ value, disabled });

const list = [tab('open'), tab('pending'), tab('done')];

const start = { awaited: null, initial: true };
const later = { awaited: null, initial: false };

test('nothing chosen selects the first enabled tab, at the start alone', () => {
  assert.equal(valueAmong(list, null, start), 'open');
  assert.equal(valueAmong([tab('open', true), tab('pending')], null, start), 'pending');
  // Cleared by the app since, through the controller: a tab added later changes nothing.
  assert.equal(valueAmong(list, null, later), null);
});

test('a value that names no tab gives way to the first enabled one', () => {
  assert.equal(valueAmong(list, 'gone', { awaited: 'gone', initial: true }), 'open');
  assert.equal(valueAmong(list, 'gone', later), 'open');
  assert.equal(valueAmong([tab('open', true), tab('done')], 'gone', later), 'done');
  assert.equal(valueAmong([tab('open', true)], 'gone', later), 'gone');
});

test('a selected tab that is there stays, disabled or not', () => {
  assert.equal(valueAmong(list, 'done', later), 'done');
  assert.equal(valueAmong([tab('open'), tab('done', true)], 'done', later), 'done');
});

test('a defaultValue is selected when its tab comes after the others', () => {
  const awaiting = { awaited: 'done', initial: false };

  assert.equal(valueAmong([tab('open')], 'open', awaiting), 'open');
  assert.equal(valueAmong(list, 'open', awaiting), 'done');
});

test('the Tab key reaches the list without its selected tab', () => {
  assert.equal(stopAmong(list, 'pending'), null);
  assert.equal(stopAmong(list, 'gone'), 'open');
  assert.equal(stopAmong(list, null), 'open');
  assert.equal(stopAmong([tab('open', true), tab('done')], 'gone'), 'done');
  assert.equal(stopAmong([tab('open', true), tab('done', true)], 'gone'), 'open');
  assert.equal(stopAmong([], 'gone'), null);
});
