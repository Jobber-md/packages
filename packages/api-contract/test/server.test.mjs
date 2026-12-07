import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  checkRequest,
  checkResponse,
  compareRoutes,
  headerObject,
  queryObject,
} from '../dist/server.js';
import { api, chatId, chats } from './fixtures.mjs';

const list = api.operations['GET /flows'];
const publish = api.operations['POST /flows/:flow/publish'];
const remove = api.operations['DELETE /flows/:flow'];
const upload = api.operations['POST /flows/import'];

test('a request passes each part through its schema, the outputs for the handler', async () => {
  const checked = await checkRequest(publish, {
    params: { flow: 'f1' },
    headers: new Headers({ 'X-Tenant-Id': 't1', cookie: 'session=1' }),
    body: { note: 'hi', extra: true },
  });

  assert.deepEqual(checked, {
    ok: true,
    value: {
      params: { flow: 'f1' },
      query: undefined,
      // The contract's default and the operation's own, nothing else of the request.
      headers: { 'x-language': 'en', 'x-tenant-id': 't1' },
      body: { note: 'hi' },
    },
  });
});

test('a query from URLSearchParams: a repeated key is a list, numbers are coerced', async () => {
  const one = await checkRequest(list, { query: new URLSearchParams('page=2&tag=a') });
  const many = await checkRequest(list, { query: new URLSearchParams('tag=a&tag=b') });

  assert.deepEqual(one.value.query, { page: 2, tag: 'a' });
  assert.deepEqual(many.value.query, { tag: ['a', 'b'] });
  assert.deepEqual(queryObject(new URLSearchParams('a=1&a=2&b=3')), { a: ['1', '2'], b: '3' });
});

test('the first part that fails is named with its issues', async () => {
  const params = await checkRequest(remove, { params: { flow: 'nope' } });
  const query = await checkRequest(list, { query: { page: '0' } });
  const headers = await checkRequest(publish, { params: { flow: 'f1' }, body: {} });
  const body = await checkRequest(publish, {
    params: { flow: 'f1' },
    headers: { 'x-tenant-id': 't1' },
    body: { note: 42 },
  });

  assert.equal(params.part, 'params');
  assert.equal(query.part, 'query');
  assert.deepEqual(query.issues[0].path, ['page']);
  assert.equal(headers.part, 'headers');
  assert.deepEqual(headers.issues[0].path, ['x-tenant-id']);
  assert.equal(body.part, 'body');
});

test("a form's body passes as the framework read it", async () => {
  const form = new FormData();
  const checked = await checkRequest(upload, { body: form });

  assert.equal(checked.value.body, form);
});

test("a response passes its status's schema, which drops what it doesn't name", async () => {
  assert.deepEqual(await checkResponse(publish, 200, { id: 'f1', name: 'A', passwordHash: 'x' }), {
    ok: true,
    body: { id: 'f1', name: 'A' },
  });
  assert.deepEqual(await checkResponse(publish, 400, { code: 'bad' }), {
    ok: true,
    body: { code: 'bad' },
  });

  const broken = await checkResponse(publish, 200, { id: 'f1' });

  assert.equal(broken.reason, 'body');
  assert.deepEqual(broken.issues[0].path, ['name']);
});

test("an undeclared status, or a body where there's none, fails", async () => {
  assert.deepEqual(await checkResponse(publish, 418, {}), {
    ok: false,
    reason: 'status',
    status: 418,
  });
  assert.equal((await checkResponse(remove, 204, { a: 1 })).reason, 'body');
  assert.deepEqual(await checkResponse(remove, 204, undefined), { ok: true, body: undefined });
  // Known by its type alone: nothing to check.
  assert.deepEqual(await checkResponse(remove, 404, 'anything'), { ok: true, body: 'anything' });
});

test('compareRoutes names what one side has and the other lacks', () => {
  const served = Object.values(api.operations)
    .filter((entry) => entry.name !== 'health.check')
    .map((entry) => ({ method: entry.method.toLowerCase(), path: entry.path }));

  assert.deepEqual(compareRoutes(api, served), [
    'health.check (GET /health) is in the contract, and nothing serves it',
  ]);
  assert.deepEqual(
    compareRoutes(api, [
      ...served,
      { method: 'GET', path: '/health' },
      { method: 'GET', path: '/extra', where: 'Extra.get' },
    ]),
    ["GET /extra (Extra.get) is served, and the contract doesn't name it"],
  );
});

test('headerObject lowercases names and joins a repeated header', () => {
  assert.deepEqual(headerObject({ 'X-A': '1', accept: ['a', 'b'], skip: undefined }), {
    'x-a': '1',
    accept: 'a, b',
  });
});

test("each param is checked by the contract's schema of its name, unless the operation has its own", async () => {
  const close = chats.operations['POST /chats/:chatId/close'];
  const page = chats.operations['GET /chats/:chatId/pages/:page'];

  assert.deepEqual(Object.keys(close.namedParams), ['chatId']);
  assert.equal(page.namedParams, undefined);

  const bad = await checkRequest(close, { params: { chatId: 'nope' } });

  assert.equal(bad.part, 'params');
  assert.deepEqual(bad.issues[0].path, ['chatId']);
  assert.deepEqual((await checkRequest(close, { params: { chatId } })).value.params, { chatId });

  // The operation's own schema decides all its params: the contract's `page` doesn't apply.
  assert.deepEqual(
    (await checkRequest(page, { params: { chatId: 'c1', page: '3' } })).value.params,
    {
      chatId: 'c1',
      page: 3,
    },
  );
});

test('an issue keeps what its library says of it, for a text, and never the input', async () => {
  const message = chats.operations['POST /chats/:chatId/messages'];
  const checked = await checkRequest(message, { params: { chatId }, body: { text: '' } });
  const [issue] = checked.issues;

  assert.deepEqual(issue.path, ['text']);
  assert.equal(issue.code, 'too_small');
  assert.equal(issue.minimum, 1);
  assert.equal('input' in issue, false);
  // Plain data: it crosses JSON as it is.
  assert.deepEqual(JSON.parse(JSON.stringify(issue)), issue);
});
