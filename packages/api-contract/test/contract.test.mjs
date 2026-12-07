import assert from 'node:assert/strict';
import { test } from 'node:test';

import { contract, group, noBody } from '../dist/index.js';
import { api, Problem } from './fixtures.mjs';

test('contract lists every operation by its address, with its dotted name', () => {
  assert.deepEqual(Object.keys(api.operations).toSorted(), [
    'DELETE /flows/:flow',
    'GET /flows',
    'GET /flows/:flow/progress',
    'GET /flows/:flow/recording',
    'GET /health',
    'POST /flows/:flow/publish',
    'POST /flows/import',
  ]);
  assert.equal(api.operations['POST /flows/:flow/publish'].name, 'flows.publish');
  assert.equal(api.operations['GET /health'].name, 'health.check');
});

test("an operation's responses are over the common ones, its own status winning", () => {
  const publish = api.operations['POST /flows/:flow/publish'];
  const remove = api.operations['DELETE /flows/:flow'];

  assert.deepEqual(Object.keys(publish.responses).toSorted(), [
    '200',
    '202',
    '400',
    '404',
    '409',
    '500',
  ]);
  assert.equal(publish.responses[400], Problem);
  assert.notEqual(remove.responses[404], Problem);
});

test("the contract's headers are checked before the operation's", () => {
  assert.equal(api.operations['GET /flows'].headers.length, 1);
  assert.equal(api.operations['POST /flows/:flow/publish'].headers.length, 2);
  assert.equal(api.operations['POST /flows/:flow/publish'].headers[0], api.headers);
});

test('two operations at one address, or a relative path, throw as the contract is made', () => {
  const operation = { method: 'GET', path: '/a', responses: { 204: noBody() } };

  assert.throws(
    () => contract({ routes: { one: operation, other: group({ two: operation }) } }),
    /other\.two and one are both GET \/a/,
  );
  assert.throws(() => contract({ routes: { one: { ...operation, path: 'a' } } }), /isn't absolute/);
});
