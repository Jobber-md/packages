import assert from 'node:assert/strict';
import { test } from 'node:test';

import * as z from 'zod';

import {
  defineContract,
  defineContracts,
  defineMeta,
  fieldsOf,
  json,
  only,
  PROBLEM_MEDIA_TYPE,
  ProblemSchema,
} from '@jobber-space/api';
import type { Api } from '@jobber-space/api';

import { api, definers, flows } from './fixtures.ts';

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

test("an operation's codes add to the common ones of their status; only(…) keeps its own alone", () => {
  const own = defineContract([
    { method: 'GET', path: '/a', response: { 200: json(), 401: 'a.expired' } },
    { method: 'GET', path: '/b', response: { 200: json(), 401: only(['b.locked']) } },
    { method: 'GET', path: '/c', response: { 200: json(), 401: 'errors.session-required' } },
  ]);
  const { operations } = defineContracts([own], { common: { 401: 'errors.session-required' } });

  assert.deepEqual(at('GET /a', operations).answers[401], {
    kind: 'refusal',
    codes: ['errors.session-required', 'a.expired'],
  });
  assert.deepEqual(at('GET /b', operations).answers[401], {
    kind: 'refusal',
    codes: ['b.locked'],
  });
  // A code given twice is one code.
  assert.deepEqual(at('GET /c', operations).answers[401], {
    kind: 'refusal',
    codes: ['errors.session-required'],
  });
});

test('the API keeps its status codes; none is an empty table', () => {
  const statusCodes = { 404: 'errors.not-found', 500: 'errors.internal' };

  assert.deepEqual(defineContracts([flows], { statusCodes }).statusCodes, statusCodes);
  assert.deepEqual(defineContracts([flows]).statusCodes, {});
});

test("a contract's defaults: each operation's meta over them, its headers where it has none", () => {
  const Tenant = z.object({ 'x-tenant': z.string() });
  const Own = z.object({ 'x-own': z.string() });
  const contract = definers.defineContract(
    [
      { method: 'GET', path: '/a', response: { 200: json() } },
      {
        method: 'GET',
        path: '/b',
        meta: { public: true },
        headers: Own,
        response: { 200: json() },
      },
    ],
    { meta: { public: false }, headers: Tenant },
  );
  const { operations } = definers.defineContracts([contract]);

  assert.deepEqual(at('GET /a', operations).meta, { public: false });
  assert.equal(at('GET /a', operations).headers, Tenant);
  assert.deepEqual(at('GET /b', operations).meta, { public: true });
  assert.equal(at('GET /b', operations).headers, Own);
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
    () => definers.defineContracts([bad]),
    /GET \/a: its meta public doesn't pass/,
  );
  assert.equal(
    definers.defineContracts([
      defineContract([{ method: 'GET', path: '/b', response: { 204: null } }]),
    ]).operations['GET /b']?.meta.public,
    false,
  );
});

test("a contract written for the app's meta is checked where it is written", () => {
  assert.throws(
    () =>
      definers.defineContract([
        // @ts-expect-error: the types check it there too.
        { method: 'GET', path: '/a', meta: { public: 'yes' }, response: { 204: null } },
      ]),
    /GET \/a: its meta public doesn't pass/,
  );

  const written = [{ method: 'GET', path: '/b', response: { 204: null } }] as const;

  // The contract as written: its meta's output is the API's, made as it is joined.
  assert.equal(definers.defineContract(written), written);
});

test('without a schema, the API keeps each meta as written', () => {
  const own = defineContract([
    { method: 'GET', path: '/a', meta: { scope: 'flows' }, response: { 204: null } },
    { method: 'GET', path: '/b', response: { 204: null } },
  ]);
  const { operations } = defineContracts([own]);

  assert.deepEqual(at('GET /a', operations).meta, { scope: 'flows' });
  assert.deepEqual(at('GET /b', operations).meta, {});
});

test('a schema that checks asynchronously is refused as the module loads', () => {
  const later = defineMeta(z.object({}).refine(async () => true));

  assert.throws(
    () => later.defineContract([{ method: 'GET', path: '/a', meta: {}, response: { 204: null } }]),
    /validates asynchronously/,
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
