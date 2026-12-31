import assert from 'node:assert/strict';
import { test } from 'node:test';

import * as z from 'zod';

import { defineContract, stream } from '@jobber-space/api';
import { Api } from '@jobber-space/api/server';

import { flowId, flows, makeServer, read, serve, toRequest, translate } from './fixtures.ts';

/* An answer checked by the contract: a success's body, a file, a stream of events. */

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
