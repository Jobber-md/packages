import assert from 'node:assert/strict';
import { test } from 'node:test';

import { defineContract, defineContracts, json } from '@jobber-space/api';
import type { Api } from '@jobber-space/api';

import { api, flows, meta } from './fixtures.ts';

function at(address: string, operations: Api['operations'] = api.operations) {
  const entry = operations[address];
  assert.ok(entry, address);
  return entry;
}

test("an operation's answers over the common ones, by address", () => {
  const entry = at('POST /flows/:flow/publish');

  // The API's meta schema made it: its default where the operation says nothing.
  assert.deepEqual(entry.meta, { public: false });
  // Each status read once: the server, the client and the streams switch on its kind.
  assert.deepEqual(entry.answers[409], {
    kind: 'refusal',
    codes: ['flows.publish.empty', 'flows.closed'],
  });
  assert.deepEqual(entry.answers[401], { kind: 'refusal', codes: ['errors.session-required'] });
  assert.equal(entry.answers[200]?.kind, 'schema');
  assert.deepEqual(entry.answers[202], { kind: 'none' });
  assert.equal(at('GET /flows/:flow/progress').answers[200]?.kind, 'stream');
  assert.deepEqual(at('GET /flows/:flow/recording').answers[200], { kind: 'bytes' });
  assert.deepEqual(at('GET /health').answers[200], { kind: 'json' });
  assert.deepEqual(at('GET /health').meta, { public: true });
});

test("an operation's own answer at a common status wins", () => {
  const own = defineContract([
    { method: 'GET', path: '/a', response: { 200: json(), 401: 'a.expired' } },
  ]);

  assert.deepEqual(
    at('GET /a', defineContracts([own], { common: { 401: 'errors.session-required' } }).operations)
      .answers[401],
    { kind: 'refusal', codes: ['a.expired'] },
  );
});

test('a path that is not absolute, or one address twice, throws as the contract is made', () => {
  assert.throws(
    // @ts-expect-error: the types want an absolute path too.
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

test("given the app's meta schema, the API checks each operation's meta as it is joined", () => {
  const bad = defineContract([
    { method: 'GET', path: '/a', meta: { public: 'yes' }, response: { 204: null } },
    { method: 'GET', path: '/b', response: { 204: null } },
  ]);

  assert.throws(
    // @ts-expect-error: the types check the meta against the schema too.
    () => defineContracts([bad], { meta }),
    /GET \/a: its meta public doesn't pass/,
  );
  assert.equal(
    defineContracts([defineContract([{ method: 'GET', path: '/b', response: { 204: null } }])], {
      meta,
    }).operations['GET /b']?.meta.public,
    false,
  );
});

test('a success answers a body and an error its codes, or the contract throws', () => {
  assert.throws(
    () => defineContract([{ method: 'GET', path: '/a', response: { 200: 'a.ok' } }]),
    /GET \/a: 200 is a success, so it answers a body, not codes/,
  );
  assert.throws(
    () => defineContract([{ method: 'GET', path: '/a', response: { 200: json(), 404: json() } }]),
    /GET \/a: 404 is an error, so it answers its codes, not a body/,
  );
  assert.throws(
    () => defineContracts([], { common: { 400: json() } }),
    /The common 400 isn't an error's code/,
  );
});
