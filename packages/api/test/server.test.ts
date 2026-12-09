import assert from 'node:assert/strict';
import { test } from 'node:test';

import * as z from 'zod';

import { defineContract, defineContracts, defineMeta, stream } from '@jobber-space/api';
import { defineContext } from '@jobber-space/api/server';
import type { Report } from '@jobber-space/api/server';

import {
  definers,
  flowId,
  flows,
  health,
  makeServer,
  problem,
  toRequest,
  translate,
} from './fixtures.ts';

const read = async (response: Response) => ({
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
    body: problem(404, 'http-404', 'Nothing here'),
  });
});

test("an address by another method is 405, with what it allows; a HEAD is its GET's headers", async () => {
  const { server } = makeServer();
  const put = await server.fetch(toRequest('PUT', '/flows', { user: 'ana' }));

  assert.equal(put.status, 405);
  assert.equal(put.headers.get('allow'), 'GET, HEAD');
  assert.equal((await put.json()).title, 'Method Not Allowed');

  const publish = await server.fetch(toRequest('GET', `/flows/${flowId}/publish`, { user: 'ana' }));

  assert.equal(publish.status, 405);
  assert.equal(publish.headers.get('allow'), 'POST');

  const head = await server.fetch(toRequest('HEAD', '/flows/drafts', { user: 'ana' }));

  assert.equal(head.status, 200);
  assert.equal(head.headers.get('content-type'), 'application/json');
  assert.equal(await head.text(), '');
  assert.equal((await server.fetch(toRequest('HEAD', '/flows/drafts'))).status, 401);
});

test('exact segments are matched before params', async () => {
  const { server, reports } = makeServer();

  assert.deepEqual(
    await read(await server.fetch(toRequest('GET', '/flows/drafts', { user: 'ana' }))),
    {
      status: 200,
      body: [],
    },
  );

  // Another method passes the exact route by and reaches the one with a param, whose handler
  // the fixtures' `after` refuses for checking no access: the report names the operation.
  await server.fetch(toRequest('DELETE', '/flows/drafts', { user: 'ana' }));

  const [report] = reports;

  assert.ok(report?.kind === 'error' && report.error instanceof Error);
  assert.match(report.error.message, /^DELETE \/flows\/:flow:/);
});

test('a param that is empty or not percent-encoded, or a segment too many, is no address', async () => {
  const { server } = makeServer();

  for (const path of ['/flows//publish', '/flows/%E0%A4%A/publish', '/flows/drafts/x/y']) {
    const answered = await server.fetch(toRequest('POST', path, { user: 'ana', body: {} }));

    assert.equal(answered.status, 404, path);
    assert.equal(answered.headers.get('allow'), null, path);
  }
});

test('without a session: 401 by the common code, before the handler', async () => {
  const { server } = makeServer();

  assert.deepEqual(await read(await server.fetch(toRequest('GET', '/flows'))), {
    status: 401,
    body: problem(401, 'errors.session-required', 'Sign in to go on'),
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
    { status: 403, body: problem(403, 'flows.publish.forbidden', 'Nu puteți publica fluxuri') },
  );
  assert.deepEqual(
    await read(
      await server.fetch(
        toRequest('POST', `/flows/${flowId}/publish`, { user: 'ana', body: { note: 'empty' } }),
      ),
    ),
    {
      status: 409,
      body: problem(409, 'flows.publish.empty', 'An empty flow has nothing to publish'),
    },
  );
  assert.deepEqual(reports, []);
});

test("an app's own error through refusalOf, with values for its text", async () => {
  const { server, store } = makeServer();

  const flow = store.get(flowId);

  assert.ok(flow);
  flow.closed = true;

  assert.deepEqual(
    await read(
      await server.fetch(toRequest('POST', `/flows/${flowId}/publish`, { user: 'ana', body: {} })),
    ),
    { status: 409, body: problem(409, 'flows.closed', 'The flow is closed: May') },
  );
});

test("a refusal the operation doesn't declare: the status's text, its own code, and a report", async () => {
  const { server, reports } = makeServer();
  const answer = await read(
    await server.fetch(
      toRequest('POST', `/flows/${flowId}/publish`, { user: 'ana', body: { note: 'undeclared' } }),
    ),
  );

  assert.deepEqual(answer, { status: 410, body: problem(410, 'flows.gone', 'http-410') });
  assert.equal(reports.length, 1);
  assert.equal(reports[0]?.kind, 'undeclared');
  assert.equal(reports[0].entry?.address, 'POST /flows/:flow/publish');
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
  assert.equal(answer.body.title, 'Bad Request');
  assert.equal(answer.body.detail, 'A note is at most 10 letters');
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

const forbidden = () => toRequest('POST', `/flows/${flowId}/publish`, { user: 'ion', body: {} });

test("a problem is application/problem+json; the app's problem gives it a type, a title, members of its own", async () => {
  const plain = await makeServer().server.fetch(forbidden());

  assert.equal(plain.headers.get('content-type'), 'application/problem+json');

  const { server } = makeServer({
    problem: (given, incoming, entry) =>
      given.code.startsWith('flows.')
        ? {
            ...given,
            type: `https://docs.example.com/problems/${given.code}`,
            title: translate(given.code, incoming),
            operation: entry?.address,
          }
        : given,
  });

  assert.deepEqual(await read(await server.fetch(forbidden())), {
    status: 403,
    body: {
      type: 'https://docs.example.com/problems/flows.publish.forbidden',
      title: "You can't publish flows",
      status: 403,
      detail: "You can't publish flows",
      code: 'flows.publish.forbidden',
      operation: 'POST /flows/:flow/publish',
    },
  });
  assert.deepEqual(await read(await server.fetch(toRequest('GET', '/flows'))), {
    status: 401,
    body: problem(401, 'errors.session-required', 'Sign in to go on'),
  });
});

test('without translate a key is its own text', async () => {
  const { server } = makeServer({ translate: undefined });

  assert.deepEqual(await read(await server.fetch(toRequest('GET', '/flows'))), {
    status: 401,
    body: problem(401, 'errors.session-required', 'errors.session-required'),
  });
});

test("a param its schema refuses is a 404, as a record that isn't there, with no report", async () => {
  const { server, reports } = makeServer();

  assert.deepEqual(
    await read(
      await server.fetch(toRequest('POST', '/flows/not-a-uuid/publish', { user: 'ana', body: {} })),
    ),
    { status: 404, body: problem(404, 'flows.not-found', 'No such flow') },
  );
  assert.deepEqual(reports, []);
});

test('a handler that checked no access: 500, and the report says which', async () => {
  const { server, reports } = makeServer();

  assert.deepEqual(
    await read(await server.fetch(toRequest('DELETE', `/flows/${flowId}`, { user: 'ana' }))),
    {
      status: 500,
      body: problem(500, 'http-500', 'Something went wrong'),
    },
  );
  const [report] = reports;

  assert.ok(report?.kind === 'error' && report.error instanceof Error);
  assert.match(report.error.message, /DELETE \/flows\/:flow: the handler checked no access/);
});

test("an answer the contract doesn't allow is never sent: 500 and a report", async () => {
  const contract = defineContract([
    { method: 'GET', path: '/bad', response: { 200: flows[0].response[200] } },
  ]);
  const reports: Report[] = [];
  const app = defineContext(defineContracts([contract]), {
    context: () => ({}),
    translate,
    report: (report) => reports.push(report),
  });
  const server = app.server([
    // @ts-expect-error: the types refuse it too.
    app.routes(contract).get('/bad', ({ response }) => response(200, [{ id: 1 }])),
  ]);
  const answer = await server.fetch(new Request('http://x/bad'));

  assert.equal(answer.status, 500);
  const [report] = reports;

  assert.ok(report?.kind === 'invalid-answer');
  assert.deepEqual(report.issues[0]?.path, [0, 'id']);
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
  assert.equal(reports[0]?.kind, 'invalid-answer');
});

test('events dropped one after another hold back none that follow', async () => {
  const ticks = defineContract([
    {
      method: 'GET',
      path: '/ticks',
      response: { 200: stream({ tick: z.object({ n: z.number() }) }) },
    },
  ]);
  const ticksApi = defineContracts([ticks]);
  // A keep-alive longer than the test: a stream that waits for it fails by the timer below.
  const app = defineContext(ticksApi, { context: () => ({}), keepAliveMs: 60_000 });
  const pause = () => new Promise((resolve) => setTimeout(resolve, 5));
  const server = app.server([
    app.routes(ticks).get('/ticks', ({ response }) =>
      response(
        200,
        (async function* () {
          await pause();
          yield { event: 'tick', data: { n: 'one' } } as never;
          await pause();
          yield { event: 'tock', data: {} } as never;
          await pause();
          yield { event: 'tick', data: { n: 'two' } } as never;
          await pause();
          yield { event: 'tick', data: { n: 3 } } as const;
        })(),
      ),
    ),
  ]);
  const answer = await server.fetch(new Request('http://api.example.com/ticks'));
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => reject(new Error('The stream waited for its keep-alive')), 2000);
  });

  try {
    assert.equal(await Promise.race([answer.text(), late]), 'event: tick\ndata: {"n":3}\n\n');
  } finally {
    clearTimeout(timer);
  }
});

test("an entry's meta is what the API's schema made of it", () => {
  const { server } = makeServer();
  const byAddress = Object.fromEntries(server.entries.map((entry) => [entry.address, entry.meta]));

  assert.deepEqual(byAddress['GET /health'], { public: true });
  assert.deepEqual(byAddress['GET /flows'], { public: false });

  const odd = defineContract([{ method: 'GET', path: '/odd', meta: {}, response: { 204: null } }]);

  assert.throws(
    () => defineMeta(z.object({}).refine(async () => true)).defineContracts([odd]),
    /validates asynchronously/,
  );
});

test('the prefix is a whole segment of the path', async () => {
  const { server } = makeServer();

  assert.equal((await server.fetch(toRequest('GET', '/health'))).status, 200);
  assert.equal((await server.fetch(new Request('http://api.example.com/apix/health'))).status, 404);
});

test("the API doesn't start when its routes and contracts differ", () => {
  const { app, flowRoutes, healthRoutes } = makeServer();
  const healthOnly = defineContext(definers.defineContracts([health]), {
    context: () => ({ user: 'ana', checked: { done: true } }),
  });

  assert.throws(() => app.server([flowRoutes]), /GET \/health has no route/);
  assert.throws(
    () => healthOnly.server([healthRoutes, flowRoutes]),
    /GET \/flows has a route, and isn't in the API's contracts/,
  );
  assert.throws(
    () =>
      healthOnly.server([
        healthOnly
          .routes(health)
          .get('/health', ({ response }) => response(200, 'ok'))
          .get('/health', ({ response }) => response(200, 'ok')),
      ]),
    /GET \/health has two routes/,
  );
  assert.throws(
    // @ts-expect-error: the types know it isn't.
    () => app.routes(health).post('/health', () => {}),
    /POST \/health isn't in the contract/,
  );
});
