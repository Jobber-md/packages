import assert from 'node:assert/strict';
import { test } from 'node:test';

import * as z from 'zod';

import { defineContract } from '@jobber-space/api';
import { Api, cors, defineApp } from '@jobber-space/api/app';
import type { ResponseEvent } from '@jobber-space/api/app';
import { serve } from '@jobber-space/api/node';
import { Refusal, wrap } from '@jobber-space/api/server';

/* The answer of an operation over `/node`: its text written at once, and the web's to a hook. */

const contract = defineContract([
  { method: 'GET', path: '/name', response: { 200: z.string(), 409: 'names.taken' } },
]);

const makeApp = (hook: (event: ResponseEvent) => Response | void | Promise<Response | void>) =>
  defineApp()
    .on('response', hook)
    .use(new Api({ name: 'names', contract }).get('/name', ({ response }) => response(200, 'Ană')));

/** What a client gets of the app at a real server. */
async function ask(app: ReturnType<typeof makeApp>, init?: RequestInit) {
  const server = await serve(app, { port: 0, signals: false });

  try {
    const answer = await fetch(`http://127.0.0.1:${server.port}/name`, init);

    return { status: answer.status, headers: answer.headers, text: await answer.text() };
  } finally {
    await server.stop();
  }
}

test('an answer’s length is of its bytes, and a HEAD’s has no body', async () => {
  const app = () => makeApp(() => {});
  const { status, headers, text } = await ask(app());

  assert.equal(status, 200);
  assert.equal(text, '"Ană"');
  assert.equal(headers.get('content-length'), '6');
  assert.equal(headers.get('content-type'), 'application/json');
  assert.equal((await ask(app(), { method: 'HEAD' })).text, '');
});

test('a hook sees the web’s Response: read, cloned, changed, or made again', async () => {
  const seen: unknown[] = [];
  const { headers } = await ask(
    makeApp(async ({ response }) => {
      const copy = response.clone();

      seen.push(response instanceof Response, response.ok, response.status, response.type);
      seen.push(await copy.json(), response.bodyUsed, copy.bodyUsed);
      response.headers.set('x-seen', 'yes');
    }),
  );

  assert.deepEqual(seen, [true, true, 200, 'default', 'Ană', false, true]);
  assert.equal(headers.get('x-seen'), 'yes');

  const again = await ask(
    makeApp(({ response }) => {
      const headers2 = new Headers(response.headers);

      headers2.set('x-again', 'yes');

      return new Response(response.body, { status: 203, headers: headers2 });
    }),
  );

  assert.deepEqual([again.status, again.text, again.headers.get('x-again')], [203, '"Ană"', 'yes']);
});

test('a refusal, and an answer CORS marks, are written at once too', async () => {
  const app = defineApp()
    .use(cors({ origin: 'https://app.example.com' }))
    .use(
      new Api({ name: 'names', contract })
        .use(
          wrap(async (_input, next) => {
            const response = await next();

            response.headers.set('x-wrapped', String(response.status));

            return response;
          }),
        )
        .get('/name', () => {
          throw new Refusal({ status: 409, code: 'names.taken' });
        }),
    );
  const { status, headers, text } = await ask(app, {
    headers: { origin: 'https://app.example.com' },
  });

  assert.equal(status, 409);
  assert.equal((JSON.parse(text) as { code: string }).code, 'names.taken');
  assert.equal(headers.get('content-length'), String(text.length));
  assert.equal(headers.get('access-control-allow-origin'), 'https://app.example.com');
  assert.equal(headers.get('x-wrapped'), '409');
});

test('on any other platform the answer is the platform’s own Response', async () => {
  const answer = await makeApp(() => {}).fetch(new Request('https://app.example.com/name'));

  assert.equal(Object.getPrototypeOf(answer), Response.prototype);
  assert.equal(await answer.json(), 'Ană');
});
