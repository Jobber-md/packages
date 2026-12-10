import assert from 'node:assert/strict';
import { test } from 'node:test';

import * as z from 'zod';

import {
  defineContract,
  defineContracts,
  PROBLEM_MEDIA_TYPE,
  ProblemSchema,
} from '@jobber-space/api';
import type { ApiContracts } from '@jobber-space/api';

// Internal: how the server makes a 400's fields, tested from the build.
import { fieldsOf } from '../dist/contract/problem.js';
import { api, flows } from './fixtures.ts';

function at(address: string, operations: ApiContracts['operations'] = api.operations) {
  const entry = operations[address];
  assert.ok(entry, address);
  return entry;
}

test("an operation's answers over the common ones, by address", () => {
  const entry = at('POST /flows/:flow/publish');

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
  assert.equal(at('GET /health').answers[200]?.kind, 'schema');
});

test("an operation's codes add to the common ones of their status", () => {
  const own = defineContract([
    { method: 'GET', path: '/a', response: { 200: z.unknown(), 401: 'a.expired' } },
    { method: 'GET', path: '/b', response: { 200: z.unknown() } },
    { method: 'GET', path: '/c', response: { 200: z.unknown(), 401: 'errors.session-required' } },
  ]);
  const { operations } = defineContracts([own], { common: { 401: 'errors.session-required' } });

  assert.deepEqual(at('GET /a', operations).answers[401], {
    kind: 'refusal',
    codes: ['errors.session-required', 'a.expired'],
  });
  assert.deepEqual(at('GET /b', operations).answers[401], {
    kind: 'refusal',
    codes: ['errors.session-required'],
  });
  // A code given twice is one code.
  assert.deepEqual(at('GET /c', operations).answers[401], {
    kind: 'refusal',
    codes: ['errors.session-required'],
  });
});

test('a path that is not absolute, or one address twice, throws as the contract is made', () => {
  assert.throws(
    // @ts-expect-error: the types want an absolute path too.
    () => defineContract([{ method: 'GET', path: 'flows', response: { 200: z.unknown() } }]),
    /the path isn't absolute/,
  );
  assert.throws(
    () =>
      defineContract([
        { method: 'GET', path: '/a', response: { 200: z.unknown() } },
        { method: 'GET', path: '/a', response: { 200: z.unknown() } },
      ]),
    /GET \/a is in the contracts twice/,
  );
  assert.throws(() => defineContracts([flows, flows]), /GET \/flows is in the contracts twice/);
});

test('a success answers a body and an error its codes, or the contract throws', () => {
  assert.throws(
    () => defineContract([{ method: 'GET', path: '/a', response: { 200: 'a.ok' } }]),
    /GET \/a: 200 is a success, so it answers a body, not codes/,
  );
  assert.throws(
    () =>
      defineContract([
        { method: 'GET', path: '/a', response: { 200: z.unknown(), 404: z.unknown() } },
      ]),
    /GET \/a: 404 is an error, so it answers its codes, not a body/,
  );
  assert.throws(
    () => defineContracts([], { common: { 400: z.unknown() } }),
    /The common 400 isn't an error's code/,
  );
});

test('ProblemSchema: a problem of this API passes, its detail filled; anything else is refused by member', async () => {
  const validate = (value: unknown) => ProblemSchema['~standard'].validate(value);

  assert.equal(PROBLEM_MEDIA_TYPE, 'application/problem+json');
  assert.deepEqual(await validate({ code: 'flows.closed', detail: 'The flow is closed' }), {
    value: { code: 'flows.closed', detail: 'The flow is closed' },
  });
  // The RFC lets a server leave the detail out: the title, or else the code, stands for it.
  assert.deepEqual(await validate({ code: 'flows.closed', title: 'Closed' }), {
    value: { code: 'flows.closed', title: 'Closed', detail: 'Closed' },
  });
  assert.deepEqual(await validate({ code: 'flows.closed' }), {
    value: { code: 'flows.closed', detail: 'flows.closed' },
  });
  assert.deepEqual(await validate({ detail: 'No code', fields: { name: [1] } }), {
    issues: [
      { message: 'code is a string', path: ['code'] },
      { message: 'fields is texts by path', path: ['fields'] },
    ],
  });
  assert.deepEqual(await validate('Bad Gateway'), {
    issues: [{ message: 'A problem is an object' }],
  });
});

test('fieldsOf: the texts of what a schema refused, by path, through translate', async () => {
  const issues = [
    { message: 'errors.required', path: ['names', 'ro'] },
    { message: 'errors.too-long', path: ['names', 'ro'], maximum: 10 },
    { message: 'errors.required', path: [] },
  ];

  assert.deepEqual(await fieldsOf(issues), {
    'names.ro': ['errors.required', 'errors.too-long'],
    '': ['errors.required'],
  });
  assert.deepEqual(
    await fieldsOf(
      issues,
      async (key, values) =>
        `${key}:${typeof values?.['maximum'] === 'number' ? values['maximum'] : ''}`,
    ),
    { 'names.ro': ['errors.required:', 'errors.too-long:10'], '': ['errors.required:'] },
  );
});
