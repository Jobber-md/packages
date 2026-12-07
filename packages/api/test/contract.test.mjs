import assert from 'node:assert/strict';
import { test } from 'node:test';

import { defineContract, defineContracts, json } from '../dist/index.js';
import { api, flows } from './fixtures.mjs';

test("an operation's answers over the common ones, by address", () => {
  const entry = api.operations['POST /flows/:flow/publish'];

  assert.equal(entry.session, true);
  assert.equal(entry.response[401], 'errors.session-required');
  assert.deepEqual(entry.response[409], ['flows.publish.empty', 'flows.closed']);
  assert.equal(entry.operation, flows[2]);
  assert.equal(api.operations['GET /health'].session, false);
});

test("an operation's own answer at a common status wins", () => {
  const own = defineContract([
    { method: 'GET', path: '/a', response: { 200: json(), 401: 'a.expired' } },
  ]);

  assert.equal(
    defineContracts([own], { common: { 401: 'errors.session-required' } }).operations['GET /a']
      .response[401],
    'a.expired',
  );
});

test('a path that is not absolute, or one address twice, throws as the contract is made', () => {
  assert.throws(
    () => defineContract([{ method: 'GET', path: 'flows', response: { 200: json() } }]),
    /the path isn't absolute/,
  );
  assert.throws(
    () =>
      defineContract([
        { method: 'GET', path: '/a', response: { 200: json() } },
        { method: 'GET', path: '/a', response: { 200: json() } },
      ]),
    /GET \/a is in the contracts twice/,
  );
  assert.throws(() => defineContracts([flows, flows]), /GET \/flows is in the contracts twice/);
});
