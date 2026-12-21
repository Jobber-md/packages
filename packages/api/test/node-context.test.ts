import assert from 'node:assert/strict';
import { AsyncLocalStorage } from 'node:async_hooks';
import { test } from 'node:test';
import { setTimeout as sleep } from 'node:timers/promises';

import * as z from 'zod';

import { bytes, defineContract, stream } from '@jobber-space/api';
import { Api, defineApp, events, serve, wrap } from '@jobber-space/api/server';

/* What a request runs in (an `AsyncLocalStorage`) is there until its last piece, over `serve` too. */

const who = z.object({
  at: z.string(),
  company: z.string().optional(),
  user: z.string().optional(),
});

const contract = defineContract([
  { method: 'GET', path: '/events', response: { 200: stream({ said: who }) } },
  { method: 'GET', path: '/pushed', response: { 200: stream({ said: who }) } },
  { method: 'GET', path: '/file', response: { 200: bytes() } },
]);

const company = new AsyncLocalStorage<string>();
const user = new AsyncLocalStorage<string>();

function build() {
  const ended: (string | undefined)[] = [];
  const say = (at: string) => ({ at, company: company.getStore(), user: user.getStore() });

  const module = new Api({ name: 'streams', contract })
    .use(wrap((_input, next) => user.run('ana', next)))
    .get('/events', ({ response }) =>
      response(
        200,
        (async function* () {
          try {
            for (const at of ['first', 'second', 'third']) {
              yield { event: 'said' as const, data: say(at) };
              await sleep(5);
            }
          } finally {
            ended.push(company.getStore());
          }
        })(),
      ),
    )
    .get('/pushed', ({ response }) =>
      response(
        200,
        events(async (emit) => {
          emit('said', say('first'));
          await sleep(5);
          emit('said', say('second'));
        }),
      ),
    )
    .get('/file', ({ response }) =>
      response(
        200,
        (async function* () {
          for (const at of ['first', 'second']) {
            yield Buffer.from(`${JSON.stringify(say(at))}\n`);
            await sleep(5);
          }
        })(),
      ),
    );

  const app = defineApp()
    .use({
      name: 'company',
      around: (request, next) => company.run(request.headers.get('x-company') ?? 'none', next),
    })
    .use(module);

  return { app, ended };
}

const said = (text: string) =>
  text
    .split('\n')
    .map((line) => line.replace(/^data: /, ''))
    .filter((line) => line.startsWith('{'))
    .map((line) => Object.values(JSON.parse(line) as object).join(' '));

for (const over of ['serve', 'app.fetch'] as const) {
  test(`a stream's pieces run in their request's context, over ${over}`, async () => {
    const { app, ended } = build();
    const server =
      over === 'serve'
        ? await serve(app, { port: 0, host: '127.0.0.1', signals: false, drainMs: 500 })
        : undefined;

    const get = async (path: string, name: string) => {
      const headers = { 'x-company': name };
      const answer = server
        ? await fetch(`http://127.0.0.1:${server.port}${path}`, { headers })
        : await app.fetch(new Request(`https://app.example.com${path}`, { headers }));

      return said(await answer.text());
    };

    try {
      // Side by side: each has its own.
      const [north, south, pushed, file] = await Promise.all([
        get('/events', 'north'),
        get('/events', 'south'),
        get('/pushed', 'east'),
        get('/file', 'west'),
      ]);

      assert.deepEqual(north, ['first north ana', 'second north ana', 'third north ana']);
      assert.deepEqual(south, ['first south ana', 'second south ana', 'third south ana']);
      assert.deepEqual(pushed, ['first east ana', 'second east ana']);
      assert.deepEqual(file, ['first west ana', 'second west ana']);
      assert.deepEqual(new Set(ended), new Set(['north', 'south']));
    } finally {
      await server?.stop();
    }
  });
}

test('a stream its client leaves is let go in its request’s context', async () => {
  const { app, ended } = build();
  const server = await serve(app, { port: 0, host: '127.0.0.1', signals: false, drainMs: 500 });

  try {
    const leaving = new AbortController();
    const answer = await fetch(`http://127.0.0.1:${server.port}/events`, {
      headers: { 'x-company': 'north' },
      signal: leaving.signal,
    });

    await answer.body?.getReader().read();
    leaving.abort();

    for (let tries = 0; ended.length === 0; tries++) {
      assert.ok(tries < 100, 'The stream was never let go');
      await sleep(10);
    }

    assert.deepEqual(ended, ['north']);
  } finally {
    await server.stop();
  }
});
