import assert from 'node:assert/strict';
import { test } from 'node:test';

import * as z from 'zod';

import { bytes, defineContract, defineContracts, stream } from '@jobber-space/api';
import {
  contentDisposition,
  defineContext,
  duty,
  events,
  file,
  ipKey,
  memoryStore,
  rateLimiter,
} from '@jobber-space/api/server';
import type { Report } from '@jobber-space/api/server';

/* The server's helpers: a stream from a callback, a file, a duty, a rate limit. Invented data. */

const answers = defineContract([
  {
    method: 'GET',
    path: '/answers/:answer',
    response: { 200: stream({ token: z.object({ text: z.string() }), done: z.null() }) },
  },
  { method: 'GET', path: '/invoices/:invoice', response: { 200: bytes() } },
  {
    method: 'POST',
    path: '/sign-in',
    response: { 204: null, 429: 'errors.too-many' },
  },
]);

const api = defineContracts([answers]);

const at = (path: string, init: RequestInit = {}) =>
  new Request(`http://api.example.com${path}`, init);

const sent = async (response: Response) =>
  (await response.text()).replaceAll(': keep-alive\n\n', '');

test('events: a callback’s events in order, started at the first read, ended by its promise', async () => {
  let started = false;
  const context = defineContext(api, { context: () => ({}) });
  const server = context.server([
    context
      .routes(answers)
      .get('/answers/:answer', ({ response }) =>
        response(
          200,
          events(async (emit) => {
            started = true;
            emit('token', { text: 'Hel' });
            await Promise.resolve();
            emit('token', { text: 'lo' });
            emit('done', null);
          }),
        ),
      )
      .get('/invoices/:invoice', ({ response }) => response(200, ''))
      .post('/sign-in', ({ response }) => response(204)),
  ]);
  const answer = await server.fetch(at('/answers/a1'));

  assert.equal(answer.headers.get('content-type'), 'text/event-stream');
  assert.equal(
    await sent(answer),
    'event: token\ndata: {"text":"Hel"}\n\nevent: token\ndata: {"text":"lo"}\n\nevent: done\ndata: null\n\n',
  );
  assert.ok(started);
});

test('events: a source’s error ends the stream, a cleanup runs once the client leaves', async () => {
  const failing = events<{ event: 'token'; data: string }>((emit, _signal, end) => {
    emit('token', 'a');
    end(new Error('the model is down'));
  });
  const read: string[] = [];

  await assert.rejects(async () => {
    for await (const { data } of failing) {
      read.push(data);
    }
  }, /the model is down/);
  assert.deepEqual(read, ['a']);

  let unsubscribed = 0;
  let aborted = false;
  let listener: ((text: string) => void) | undefined;
  const subscription = events<{ event: 'token'; data: string }>((emit, signal) => {
    listener = (text) => emit('token', text);
    signal.addEventListener('abort', () => {
      aborted = true;
    });

    return () => {
      unsubscribed += 1;
    };
  });
  const iterator = subscription[Symbol.asyncIterator]();
  const first = iterator.next();

  listener?.('hi');
  assert.deepEqual(await first, { done: false, value: { event: 'token', data: 'hi' } });
  await iterator.return?.();
  await iterator.return?.();
  assert.equal(unsubscribed, 1);
  assert.ok(aborted);
});

test('file: its type and its name, in plain ASCII and in UTF-8', async () => {
  assert.equal(contentDisposition('report.pdf'), 'attachment; filename="report.pdf"');
  assert.equal(contentDisposition(undefined, true), 'inline');
  assert.equal(
    contentDisposition('Счёт 42 (final).pdf'),
    `attachment; filename="____ 42 (final).pdf"; filename*=UTF-8''%D0%A1%D1%87%D1%91%D1%82%2042%20%28final%29.pdf`,
  );

  const context = defineContext(api, { context: () => ({}) });
  const server = context.server([
    context
      .routes(answers)
      .get('/answers/:answer', ({ response }) =>
        response(
          200,
          events(() => {}),
        ),
      )
      .get('/invoices/:invoice', ({ params, response }) =>
        params.invoice === 'stream'
          ? response(
              200,
              file(new Blob(['%PDF']).stream(), { type: 'application/pdf', inline: true }),
            )
          : response(200, file('%PDF', { type: 'application/pdf', filename: 'Счёт.pdf' })),
      )
      .post('/sign-in', ({ response }) => response(204)),
  ]);
  const invoice = await server.fetch(at('/invoices/i1'));

  assert.equal(invoice.headers.get('content-type'), 'application/pdf');
  assert.match(invoice.headers.get('content-disposition') ?? '', /filename\*=UTF-8''%D0%A1/);
  assert.equal(await invoice.text(), '%PDF');

  const streamed = await server.fetch(at('/invoices/stream'));

  assert.equal(streamed.headers.get('content-disposition'), 'inline');
  assert.equal(await streamed.text(), '%PDF');
});

class Access {
  readonly #granted: readonly string[];

  constructor(granted: readonly string[]) {
    this.#granted = granted;
  }

  can(permission: string) {
    return this.#granted.includes(permission);
  }
}

test('duty: a success with a duty unused is a 500 and a report; one used, or a refusal, owes none', async () => {
  const reports: Report[] = [];
  const context = defineContext(api, {
    context: () => ({ access: duty('access', new Access(['invoices.read'])) }),
    report: (report) => reports.push(report),
  });
  const server = context.server([
    context
      .routes(answers)
      .get('/answers/:answer', ({ response }) =>
        response(
          200,
          events(() => {}),
        ),
      )
      .get('/invoices/:invoice', ({ params, access, response }) => {
        // A method of the value works on the value itself: its private fields too.
        if (params.invoice === 'checked' && !access.can('invoices.read')) {
          throw new Error('unreachable');
        }

        return response(200, 'PDF');
      })
      .post('/sign-in', ({ response }) => response(204)),
  ]);

  assert.equal((await server.fetch(at('/invoices/checked'))).status, 200);
  assert.equal(reports.length, 0);

  const unchecked = await server.fetch(at('/invoices/unchecked'));

  assert.equal(unchecked.status, 500);
  assert.ok(reports[0]?.kind === 'error');
  assert.match(String(reports[0].error), /GET \/invoices\/:invoice didn't use its access/);
});

test('rateLimiter: refused with 429 and Retry-After once over, by address and by value', async () => {
  const limits = rateLimiter({ store: memoryStore() });
  const context = defineContext(api, {
    context: () => ({}),
    translate: (key, _request, values) => `${key} ${JSON.stringify(values)}`,
  });
  const server = context.server([
    context
      .routes(answers)
      .get('/answers/:answer', ({ response }) =>
        response(
          200,
          events(() => {}),
        ),
      )
      .get('/invoices/:invoice', ({ response }) => response(200, ''))
      .post('/sign-in', async ({ request, response }) => {
        await limits.count(request, {
          key: 'sign-in',
          ip: { limit: 3, ttlMs: 60_000 },
          by: { value: request.headers.get('x-email') ?? '', limit: 2, ttlMs: 900_000 },
        });

        return response(204);
      }),
  ]);
  const signIn = (ip: string, email: string) =>
    server.fetch(at('/sign-in', { method: 'POST', headers: { 'x-email': email } }), { ip });

  assert.equal((await signIn('203.0.113.7', 'ana@example.com')).status, 204);
  assert.equal((await signIn('203.0.113.8', 'ana@example.com')).status, 204);

  const byEmail = await signIn('203.0.113.9', 'ana@example.com');
  const problem = await byEmail.json();

  assert.equal(byEmail.status, 429);
  assert.equal(problem.code, 'errors.too-many');
  assert.equal(byEmail.headers.get('retry-after'), '900');
  assert.match(problem.detail, /"limit":2/);

  // One /64 is one caller: three hits from it, a fourth refused.
  await signIn('2001:db8:1:2::a', 'bob@example.com');
  await signIn('2001:db8:1:2::b', 'eve@example.com');
  await signIn('2001:db8:1:2:ffff::c', 'kim@example.com');
  assert.equal((await signIn('2001:db8:1:2::d', 'lee@example.com')).status, 429);
  assert.equal((await signIn('2001:db8:1:3::d', 'lee@example.com')).status, 204);
});

test('ipKey: IPv4 as it is, IPv4 inside IPv6 as IPv4, IPv6 by its /64', () => {
  assert.equal(ipKey('203.0.113.7'), '203.0.113.7');
  assert.equal(ipKey('::ffff:203.0.113.7'), '203.0.113.7');
  assert.equal(ipKey('2001:DB8:0001:0002:aaaa::1'), '2001:db8:1:2::/64');
  assert.equal(ipKey('2001:db8::1'), '2001:db8:0:0::/64');
  assert.equal(ipKey('fe80::1%eth0'), 'fe80:0:0:0::/64');
  assert.equal(ipKey('::1'), '0:0:0:0::/64');
});
