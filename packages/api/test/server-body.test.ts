import assert from 'node:assert/strict';
import { test } from 'node:test';

import { flowId, makeServer, problem, read, toRequest } from './fixtures.ts';

/* A request's body read: its limit, its type, its JSON. */

test('a body over its limit is a 413 before the handler, counted as it is read', async () => {
  const { server, reports } = makeServer(
    { limits: { json: 32, form: 512 } },
    { statusCodes: { 413: 'errors.too-large' } },
  );
  const large = await server.fetch(
    toRequest('POST', `/flows/${flowId}/publish`, {
      user: 'ana',
      body: { note: 'x'.repeat(64) },
    }),
  );

  assert.deepEqual(await read(large), {
    status: 413,
    body: problem(413, 'errors.too-large', 'The body is too large'),
  });

  // A body that says nothing of its length is counted all the same.
  const chunks = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(new TextEncoder().encode('{"note":"'));
      controller.enqueue(new TextEncoder().encode('y'.repeat(64)));
      controller.close();
    },
  });
  const unsized = await server.fetch(
    new Request(`http://api.example.com/api/flows/${flowId}/publish`, {
      method: 'POST',
      headers: { authorization: 'Bearer ana', 'content-type': 'application/json' },
      body: chunks,
      duplex: 'half',
    } as RequestInit),
  );

  assert.equal(unsized.status, 413);

  // An upload as it comes off the network: its bytes, and the type that names its boundary.
  const form = new FormData();

  form.set('name', 'z'.repeat(1024));

  const encoded = new Response(form);
  const upload = await server.fetch(
    new Request('http://api.example.com/api/flows/import', {
      method: 'POST',
      headers: {
        authorization: 'Bearer ana',
        'content-type': encoded.headers.get('content-type') ?? '',
      },
      body: await encoded.arrayBuffer(),
    }),
  );

  assert.equal(upload.status, 413);

  const small = new FormData();

  small.set('name', 'Intro');

  assert.deepEqual(
    await read(
      await server.fetch(toRequest('POST', '/flows/import', { user: 'ana', body: small })),
    ),
    { status: 201, body: { id: 'f2', name: 'Intro' } },
  );
  assert.equal(reports.length, 0);
});

test('a JSON body: of a JSON type alone, none for its schema to judge, no key that reaches a prototype', async () => {
  const { server } = makeServer();
  const publish = (body: string, type?: string) =>
    server.fetch(
      new Request(`http://api.example.com/api/flows/${flowId}/publish`, {
        method: 'POST',
        headers: {
          authorization: 'Bearer ana',
          ...(type !== undefined && { 'content-type': type }),
        },
        body,
      }),
    );

  // A form another site's page posts asks no preflight: its body is never read as JSON.
  const plain = await read(await publish('{"note":"hi"}', 'text/plain'));

  assert.equal(plain.status, 415);
  assert.equal(plain.body.title, 'Unsupported Media Type');
  assert.equal((await publish('{"note":"hi"}', 'application/merge-patch+json')).status, 200);
  assert.equal((await publish('{"note":"hi"}', 'application/json; charset=utf-8')).status, 200);

  // None at all, of any type, or only spaces, is `undefined`: the schema's to judge.
  assert.equal((await publish('')).status, 400);
  assert.equal((await publish('  ', 'application/json')).status, 400);

  const poisoned = await read(
    await publish('{"note":"hi","x":[{"__proto__":{"admin":true}}]}', 'application/json'),
  );

  assert.equal(poisoned.status, 400);
  assert.deepEqual(poisoned.body.details[0].path, ['x', 0, '__proto__']);
  assert.equal(
    (await publish('{"constructor":{"prototype":{"admin":true}}}', 'application/json')).status,
    400,
  );
  // A key named so, without what reaches a prototype, is a key like another.
  assert.equal((await publish('{"note":"ok","constructor":"x"}', 'application/json')).status, 200);

  // Nested thousands deep, as `JSON.parse` takes it: found at any depth, and never a 500.
  const depth = 20_000;
  const deep = await read(
    await publish(
      `${'{"a":'.repeat(depth)}{"__proto__":1}${'}'.repeat(depth)}`,
      'application/json',
    ),
  );

  assert.equal(deep.status, 400);
  assert.equal(deep.body.details[0].path.length, depth + 1);
  assert.equal(
    (await publish(`${'['.repeat(depth)}${']'.repeat(depth)}`, 'application/json')).status,
    400,
  );
});
