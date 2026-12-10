import assert from 'node:assert/strict';
import { test } from 'node:test';

import * as z from 'zod';

import { defineContract, stream } from '@jobber-space/api';
import { Api, defineApp } from '@jobber-space/api/app';
import { exchangeOf, middleware, Refusal } from '@jobber-space/api/server';
import type { MiddlewareInput, Report } from '@jobber-space/api/server';

import {
  api,
  flowId,
  flows,
  health,
  makeServer,
  problem,
  serve,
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
  // doesn't do the fixtures' duty of checking access: the report names the operation.
  await server.fetch(toRequest('DELETE', '/flows/drafts', { user: 'ana' }));

  const [report] = reports;

  assert.ok(report?.kind === 'error' && report.error instanceof Error);
  assert.match(report.error.message, /DELETE \/flows\/:flow didn't do its duty/);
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

test("an answer the contract doesn't allow is never sent: 500 and a report", async () => {
  const contract = defineContract([
    { method: 'GET', path: '/bad', response: { 200: flows[0].response[200] } },
  ]);
  const { server, reports } = serve(
    [
      // @ts-expect-error: the types refuse it too.
      new Api({ name: 'bad', contract }).get('/bad', ({ response }) => response(200, [{ id: 1 }])),
    ],
    { translate },
  );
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
  const pause = () => new Promise((resolve) => setTimeout(resolve, 5));
  const { server } = serve([
    // A keep-alive longer than the test: a stream that waits for it fails by the timer below.
    new Api({ name: 'ticks', contract: ticks, keepAliveMs: 60_000 }).get('/ticks', ({ response }) =>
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

test('the prefix is a whole segment of the path', async () => {
  const { server } = makeServer();

  assert.equal((await server.fetch(toRequest('GET', '/health'))).status, 200);
  assert.equal((await server.fetch(new Request('http://api.example.com/apix/health'))).status, 404);
});

const healthModule = () => new Api({ name: 'health', contract: health });

/** A handler no test reaches: its route is refused as it is written. */
const unreached = (): never => {
  throw new Error('unreached');
};

test("a module's routes are its contract's, each once and each ending with its handler", () => {
  assert.throws(() => {
    // @ts-expect-error: the types know it isn't in the contract.
    healthModule().get('/flows', unreached);
  }, /GET \/flows isn't in the contract of "health"/);
  assert.throws(() => {
    // @ts-expect-error: the types know the method isn't the contract's.
    healthModule().post('/health', unreached);
  }, /POST \/health isn't in the contract of "health"/);
  assert.throws(
    () => healthModule().get('/health', unreached).get('/health', unreached),
    /GET \/health has two routes in "health"/,
  );
  const nothing = middleware(() => {});

  assert.throws(() => {
    // @ts-expect-error: the types know a route ends with its handler.
    healthModule().get('/health', nothing);
  }, /GET \/health: a route ends with its handler/);
  // @ts-expect-error: the types know only `middleware` and `wrap` make a middleware.
  assert.throws(() => healthModule().get('/health', {}, unreached), /Not a middleware/);
  // @ts-expect-error: the same at a module.
  assert.throws(() => healthModule().use({}), /Not a middleware/);
});

test("the app doesn't take a module with an operation of its contract left without a route", () => {
  const { flowsModule } = makeServer();
  const partial = new Api({ name: 'flows', contract: flows })
    .get('/flows', ({ response }) => response(200, []))
    .get('/flows/drafts', ({ response }) => response(200, []));

  assert.throws(() => serve([healthModule()]), /GET \/health of the contract has no route/);
  assert.throws(
    () => serve([partial]),
    /POST \/flows\/:flow\/publish, .* of the contract have no route/,
  );
  assert.doesNotThrow(() => serve([flowsModule]));
});

test("a module's middleware runs before the request is checked, a route's own after, on the checked parts", async () => {
  const seen: unknown[] = [];
  const signIn = middleware(({ request }) => {
    if (!request.headers.has('authorization')) {
      throw new Refusal({ status: 401 });
    }

    return { user: 'ana' };
  });
  const noted = middleware(
    ({ user, body }: MiddlewareInput & { user: string; body: { note?: string | undefined } }) => {
      seen.push([user, body.note]);

      return { note: body.note ?? '' };
    },
  );
  const module = new Api({ name: 'flows', contract: flows })
    // Written before `.use`, it is open to anyone.
    .get('/flows/drafts', ({ response }) => response(200, []))
    .use(signIn)
    .get('/flows', ({ response }) => response(200, []))
    .post('/flows/:flow/publish', noted, ({ note, user, response }) =>
      response(200, { id: flowId, name: `${user}: ${note}` }),
    )
    .delete('/flows/:flow', ({ response }) => response(204))
    .get('/flows/:flow/progress', ({ response }) => response(200, (async function* () {})()))
    .get('/flows/:flow/recording', ({ response }) => response(200, ''))
    .post('/flows/import', ({ response }) => response(201, { id: 'f', name: '' }));
  const { server } = serve([module], { prefix: '/api', translate, common: api.common });

  assert.equal((await server.fetch(toRequest('GET', '/flows/drafts'))).status, 200);

  // No session and a body its schema refuses: the module's middleware refuses first.
  assert.equal(
    (
      await server.fetch(
        toRequest('POST', `/flows/${flowId}/publish`, { body: { note: 'far too long a note' } }),
      )
    ).status,
    401,
  );
  assert.equal(
    (
      await server.fetch(
        toRequest('POST', `/flows/${flowId}/publish`, {
          user: 'ana',
          body: { note: 'far too long a note' },
        }),
      )
    ).status,
    400,
  );
  assert.deepEqual(seen, []);
  assert.deepEqual(
    await read(
      await server.fetch(
        toRequest('POST', `/flows/${flowId}/publish`, {
          user: 'ana',
          body: { note: 'hi', extra: 1 },
        }),
      ),
    ),
    { status: 200, body: { id: flowId, name: 'ana: hi' } },
  );
  // The route's own middleware got the body as its schema made it: what it doesn't name is gone.
  assert.deepEqual(seen, [['ana', 'hi']]);
});

test("every answer carries the request's id: the caller's when it fits, a new one when not", async () => {
  const { server } = makeServer();
  const given = await server.fetch(
    toRequest('GET', '/health', { headers: { 'x-request-id': 'gw-1' } }),
  );

  assert.equal(given.headers.get('x-request-id'), 'gw-1');

  // A refusal, and an address that isn't there, carry it too.
  const made = await server.fetch(toRequest('GET', '/flows'));
  const nowhere = await server.fetch(toRequest('GET', '/nowhere'));

  assert.match(made.headers.get('x-request-id') ?? '', /^[\da-f-]{36}$/);
  assert.match(nowhere.headers.get('x-request-id') ?? '', /^[\da-f-]{36}$/);

  // One a log line could break on is not taken.
  const unfit = await server.fetch(
    toRequest('GET', '/health', { headers: { 'x-request-id': 'a b' } }),
  );

  assert.notEqual(unfit.headers.get('x-request-id'), 'a b');
});

test("the hooks know the request: its id and connection, the operation, the answer's headers", async () => {
  const seen: unknown[] = [];
  const { server } = makeServer({
    auth: ({ request: incoming, entry }) => {
      seen.push([exchangeOf(incoming), entry.address]);

      return { user: 'ana', owed: undefined };
    },
    problem: (given, _incoming, _entry, headers) => {
      headers.set('content-language', 'en');

      return given;
    },
  });
  const request = toRequest('POST', `/flows/${flowId}/publish`, {
    body: { note: 'too long for a note' },
    headers: { 'x-request-id': 'gw-2' },
  });
  const answer = await server.fetch(request, { ip: '203.0.113.7', host: 'app.example.com' });

  assert.equal(answer.status, 400);
  assert.equal(answer.headers.get('content-language'), 'en');
  assert.deepEqual(seen, [
    [{ ip: '203.0.113.7', host: 'app.example.com', id: 'gw-2' }, 'POST /flows/:flow/publish'],
  ]);
  assert.throws(() => exchangeOf(new Request('http://api.example.com/')), TypeError);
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
