import assert from 'node:assert/strict';
import { test } from 'node:test';

import { defineContract, defineContracts } from '../dist/index.js';
import { defineContext } from '../dist/server.js';
import { api, flowId, flows, health, makeServer, toRequest, translate } from './fixtures.mjs';

const read = async (response) => ({
  status: response.status,
  body: response.headers.get('content-type')?.includes('json')
    ? await response.json()
    : await response.text(),
});

test('a success: the request checked, the body passed through its schema', async () => {
  const { server } = makeServer();
  const answer = await read(
    await server.fetch(
      toRequest('POST', `/flows/${flowId}/publish`, {
        user: 'ana',
        body: { note: 'hi', extra: 1 },
      }),
    ),
  );

  // `secret` isn't in the schema of 200, so it never leaves.
  assert.deepEqual(answer, { status: 200, body: { id: flowId, name: 'Welcome' } });
});

test('a status without a body, an open operation, an address that is not there', async () => {
  const { server } = makeServer();

  assert.deepEqual(
    await read(
      await server.fetch(
        toRequest('POST', `/flows/${flowId}/publish`, { user: 'ana', body: { note: 'later' } }),
      ),
    ),
    { status: 202, body: '' },
  );
  assert.deepEqual(await read(await server.fetch(toRequest('GET', '/health'))), {
    status: 200,
    body: 'ok',
  });
  assert.deepEqual(await read(await server.fetch(toRequest('GET', '/nowhere', { user: 'ana' }))), {
    status: 404,
    body: { code: 'http-404', text: 'Nothing here' },
  });
});

test('exact segments are matched before params', async () => {
  const { server } = makeServer();

  assert.deepEqual(
    await read(await server.fetch(toRequest('GET', '/flows/drafts', { user: 'ana' }))),
    {
      status: 200,
      body: [],
    },
  );
});

test('without a session: 401 by the common code, before the handler', async () => {
  const { server } = makeServer();

  assert.deepEqual(await read(await server.fetch(toRequest('GET', '/flows'))), {
    status: 401,
    body: { code: 'errors.session-required', text: 'Sign in to go on' },
  });
});

test("a refusal the operation declares: its code and its text in the caller's language", async () => {
  const { server, reports } = makeServer();

  assert.deepEqual(
    await read(
      await server.fetch(
        toRequest('POST', `/flows/${flowId}/publish`, { user: 'ion', body: {}, language: 'ro' }),
      ),
    ),
    { status: 403, body: { code: 'flows.publish.forbidden', text: 'Nu puteți publica fluxuri' } },
  );
  assert.deepEqual(
    await read(
      await server.fetch(
        toRequest('POST', `/flows/${flowId}/publish`, { user: 'ana', body: { note: 'empty' } }),
      ),
    ),
    {
      status: 409,
      body: { code: 'flows.publish.empty', text: 'An empty flow has nothing to publish' },
    },
  );
  assert.deepEqual(reports, []);
});

test("an app's own error through refusalOf, with values for its text", async () => {
  const { server, store } = makeServer();

  store.get(flowId).closed = true;

  assert.deepEqual(
    await read(
      await server.fetch(toRequest('POST', `/flows/${flowId}/publish`, { user: 'ana', body: {} })),
    ),
    { status: 409, body: { code: 'flows.closed', text: 'The flow is closed: May' } },
  );
});

test("a refusal the operation doesn't declare: the status's text, its own code, and a report", async () => {
  const { server, reports } = makeServer();
  const answer = await read(
    await server.fetch(
      toRequest('POST', `/flows/${flowId}/publish`, { user: 'ana', body: { note: 'undeclared' } }),
    ),
  );

  assert.deepEqual(answer, { status: 410, body: { code: 'flows.gone', text: 'http-410' } });
  assert.equal(reports.length, 1);
  assert.equal(reports[0].kind, 'undeclared');
  assert.equal(reports[0].entry.address, 'POST /flows/:flow/publish');
});

test('a request its schemas refuse: 400, the fields translated, the first as the text', async () => {
  const { server } = makeServer();
  const answer = await read(
    await server.fetch(
      toRequest('POST', `/flows/${flowId}/publish`, {
        user: 'ana',
        body: { note: 'far too long a note' },
      }),
    ),
  );

  assert.equal(answer.status, 400);
  assert.equal(answer.body.code, 'errors.validation');
  assert.equal(answer.body.text, 'A note is at most 10 letters');
  assert.deepEqual(answer.body.fields, { note: ['A note is at most 10 letters'] });
  assert.equal(answer.body.details[0].message, 'errors.note-too-long');

  const query = await read(await server.fetch(toRequest('GET', '/flows?page=0', { user: 'ana' })));

  assert.equal(query.status, 400);
  assert.deepEqual(Object.keys(query.body.fields), ['page']);

  const broken = await server.fetch(
    new Request(`http://api.example.com/api/flows/${flowId}/publish`, {
      method: 'POST',
      headers: { authorization: 'Bearer ana' },
      body: '{',
    }),
  );

  assert.equal(broken.status, 400);
});

test("a param its schema refuses is a 404, as a record that isn't there, with no report", async () => {
  const { server, reports } = makeServer();

  assert.deepEqual(
    await read(
      await server.fetch(toRequest('POST', '/flows/not-a-uuid/publish', { user: 'ana', body: {} })),
    ),
    { status: 404, body: { code: 'flows.not-found', text: 'No such flow' } },
  );
  assert.deepEqual(reports, []);
});

test('a handler that checked no access: 500, and the report says which', async () => {
  const { server, reports } = makeServer();

  assert.deepEqual(
    await read(await server.fetch(toRequest('DELETE', `/flows/${flowId}`, { user: 'ana' }))),
    {
      status: 500,
      body: { code: 'http-500', text: 'Something went wrong' },
    },
  );
  assert.equal(reports[0].kind, 'error');
  assert.match(reports[0].error.message, /DELETE \/flows\/:flow: the handler checked no access/);
});

test("an answer the contract doesn't allow is never sent: 500 and a report", async () => {
  const contract = defineContract([
    { method: 'GET', path: '/bad', response: { 200: flows[0].response[200] } },
  ]);
  const app = defineContext({
    context: () => ({}),
    translate,
    report: (report) => reports.push(report),
  });
  const reports = [];
  const server = app.api(defineContracts([contract]), [
    app.routes(contract).get('/bad', ({ response }) => response(200, [{ id: 1 }])),
  ]);
  const answer = await server.fetch(new Request('http://x/bad'));

  assert.equal(answer.status, 500);
  assert.equal(reports[0].kind, 'invalid-answer');
  assert.deepEqual(reports[0].issues[0].path, [0, 'id']);
});

test('a file and an upload', async () => {
  const { server } = makeServer();
  const recording = await server.fetch(
    toRequest('GET', `/flows/${flowId}/recording`, { user: 'ana' }),
  );

  assert.equal(recording.headers.get('content-type'), 'audio/wav');
  assert.equal(await recording.text(), 'RIFF');

  const form = new FormData();

  form.set('name', 'Imported');

  assert.deepEqual(
    await read(await server.fetch(toRequest('POST', '/flows/import', { user: 'ana', body: form }))),
    {
      status: 201,
      body: { id: 'f2', name: 'Imported' },
    },
  );
});

test("a stream of events: each event's data checked, one its schema refuses dropped", async () => {
  const { server, reports } = makeServer();
  const answer = await server.fetch(toRequest('GET', `/flows/${flowId}/progress`, { user: 'ana' }));

  assert.equal(answer.headers.get('content-type'), 'text/event-stream');

  const text = (await answer.text()).replaceAll(': keep-alive\n\n', '');

  assert.equal(
    text,
    'event: progress\ndata: {"done":1}\n\nevent: note\ndata: "half way"\n\nevent: progress\ndata: {"done":2}\n\n',
  );
  assert.equal(reports[0].kind, 'invalid-answer');
});

test("the API doesn't start when its routes and contracts differ", () => {
  const { app, flowRoutes } = makeServer();

  assert.throws(() => app.api(api, [flowRoutes]), /GET \/health has no route/);
  assert.throws(
    () =>
      app.api(defineContracts([health]), [app.routes(health).get('/health', () => {}), flowRoutes]),
    /GET \/flows has a route, and isn't in the API's contracts/,
  );
  assert.throws(
    () =>
      app.api(defineContracts([health]), [
        app
          .routes(health)
          .get('/health', () => {})
          .get('/health', () => {}),
      ]),
    /GET \/health has two routes/,
  );
  assert.throws(
    () => app.routes(health).post('/health', () => {}),
    /POST \/health isn't in the contract/,
  );
});
