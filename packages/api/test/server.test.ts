import assert from 'node:assert/strict';
import { test } from 'node:test';

import { Api, exchangeOf, middleware, Refusal } from '@jobber-space/api/server';
import type { MiddlewareInput } from '@jobber-space/api/server';

import {
  api,
  flowId,
  flows,
  health,
  makeServer,
  problem,
  read,
  serve,
  toRequest,
  translate,
} from './fixtures.ts';

/* An operation run: the address a request finds, its module's routes and middleware, its id. */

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
