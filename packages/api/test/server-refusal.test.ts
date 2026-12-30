import assert from 'node:assert/strict';
import { test } from 'node:test';

import { Api, defineApp, exchangeOf, middleware, Refusal } from '@jobber-space/api/server';
import type { Report } from '@jobber-space/api/server';

import { api, flowId, flows, makeServer, problem, read, toRequest, translate } from './fixtures.ts';

/* A refusal answered as its problem: its status, its code, its text, and what the report says. */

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
      headers: { authorization: 'Bearer ana', 'content-type': 'application/json' },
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
  const { server } = makeServer({}, { translate: undefined });

  assert.deepEqual(await read(await server.fetch(toRequest('GET', '/flows'))), {
    status: 401,
    body: problem(401, 'errors.session-required', 'errors.session-required'),
  });
});

test("a param its schema refuses is a 404, as an address that isn't there, with no report", async () => {
  const { server, reports } = makeServer();

  assert.deepEqual(
    await read(
      await server.fetch(toRequest('POST', '/flows/not-a-uuid/publish', { user: 'ana', body: {} })),
    ),
    { status: 404, body: problem(404, 'http-404', 'Nothing here') },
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
  assert.match(report.error.message, /DELETE \/flows\/:flow didn't do its duty: access/);
});

test("an app's error is refused knowing its request and operation; the refusal's headers go with it", async () => {
  const seen: unknown[] = [];
  const reports: (Report & { readonly id: string })[] = [];
  // A middleware that fails for every request: a database that is down.
  const down = middleware((): Record<never, never> => {
    throw new Error('busy');
  });
  const module = new Api({
    name: 'flows',
    contract: flows,
    refusalOf: (_error, incoming, entry) => {
      seen.push([exchangeOf(incoming).id, entry?.address]);

      return { status: 429, headers: { 'retry-after': '60' } };
    },
  })
    .use(down)
    .get('/flows', ({ response }) => response(200, []))
    .get('/flows/drafts', ({ response }) => response(200, []))
    .post('/flows/:flow/publish', ({ response }) => response(202))
    .delete('/flows/:flow', ({ response }) => response(204))
    .get('/flows/:flow/progress', ({ response }) => response(200, (async function* () {})()))
    .get('/flows/:flow/recording', ({ response }) => response(200, ''))
    .post('/flows/import', ({ response }) => response(201, { id: 'f', name: '' }));
  const busy = defineApp({ common: api.common })
    .use(module)
    .on('report', ({ report, id }) => {
      reports.push({ ...report, id });
    });
  const answer = await busy.fetch(
    new Request('http://api.example.com/flows', { headers: { 'x-request-id': 'gw-3' } }),
  );

  assert.equal(answer.status, 429);
  assert.equal(answer.headers.get('retry-after'), '60');
  assert.deepEqual(await answer.json(), problem(429, 'http-429', 'http-429'));
  assert.deepEqual(seen, [['gw-3', 'GET /flows']]);
  // No operation declares it, so it is reported, with the request it was.
  assert.equal(reports[0]?.kind, 'undeclared');
  assert.equal(reports[0].id, 'gw-3');
});

test('refuse: an error before the API, answered as any refusal, with no operation and no report', async () => {
  const { server, reports } = makeServer({}, { statusCodes: { 413: 'errors.too-large' } });
  const answer = await server.refuse(
    new Refusal({ status: 413 }),
    toRequest('POST', '/flows/import', { headers: { 'x-request-id': 'gw-4' } }),
  );

  assert.equal(answer.headers.get('x-request-id'), 'gw-4');
  assert.deepEqual(await read(answer), {
    status: 413,
    body: problem(413, 'errors.too-large', 'The body is too large'),
  });

  const broken = await server.refuse(new Error('no database'), toRequest('GET', '/flows'));

  assert.equal(broken.status, 500);
  assert.equal(reports.length, 1);
  assert.equal(reports[0]?.kind, 'error');
});

test("a status no operation names takes the app's code for it, then http-<status>", async () => {
  const { server } = makeServer({}, { statusCodes: { 413: 'errors.too-large' } });

  assert.deepEqual(await read(await server.fetch(toRequest('GET', '/nowhere'))), {
    status: 404,
    body: problem(404, 'http-404', 'Nothing here'),
  });
});
