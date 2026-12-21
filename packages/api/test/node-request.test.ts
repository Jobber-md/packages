import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createServer, request as send } from 'node:http';
import type { AddressInfo } from 'node:net';
import { connect } from 'node:net';
import { test } from 'node:test';

import * as z from 'zod';

import { defineContract } from '@jobber-space/api';
import { Api, defineApp, requestListener } from '@jobber-space/api/server';
import type { Served } from '@jobber-space/api/server';

/* The request `serve` gives: made as it is asked for, and the web's whatever is asked. */

/** A server over an app, or over what a test makes of a request. */
async function listen(app: Served | ((request: Request) => Promise<unknown>)) {
  const served: Served =
    typeof app === 'function'
      ? { fetch: async (request) => Response.json((await app(request)) ?? null) }
      : app;
  // This host alone: on every address, another program may hold the same port here, and answer.
  const server = createServer(requestListener(served)).listen(0, '127.0.0.1');

  await once(server, 'listening');

  const { port } = server.address() as AddressInfo;

  return {
    port,
    at: `http://127.0.0.1:${port}`,
    close: () => {
      server.closeAllConnections();
      server.close();
    },
  };
}

/** A request written by hand, and the whole answer. */
async function raw(port: number, lines: string[], body = ''): Promise<string> {
  const socket = connect(port, '127.0.0.1');
  let answer = '';

  socket.setEncoding('utf8');
  socket.on('data', (chunk: string) => {
    answer += chunk;
  });
  socket.write(`${lines.join('\r\n')}\r\n\r\n${body}`);
  await once(socket, 'close');

  return answer;
}

test('its headers are the web’s: any case, one sent twice joined, a cookie by its own sign', async () => {
  const server = await listen(async ({ headers }) => ({
    instance: headers instanceof Headers,
    one: headers.get('X-ONE'),
    twice: headers.get('x-twice'),
    authorization: headers.get('authorization'),
    cookie: headers.get('cookie'),
    none: headers.get('x-none'),
    has: [headers.has('X-One'), headers.has('x-none')],
    // Read whole, they say the same as one at a time.
    same: [...headers].every(([name, value]) => headers.get(name) === value),
    copied: new Headers(headers).get('x-twice'),
  }));

  try {
    const answer = await raw(server.port, [
      'GET / HTTP/1.1',
      'Host: app.example.com',
      'X-One: 1',
      'X-Twice: a',
      'x-twice: b',
      'Authorization: one',
      'Authorization: two',
      'Cookie: a=1',
      'Cookie: b=2',
      'Connection: close',
    ]);

    assert.deepEqual(JSON.parse(answer.slice(answer.indexOf('{'), answer.lastIndexOf('}') + 1)), {
      instance: true,
      one: '1',
      twice: 'a, b',
      authorization: 'one, two',
      cookie: 'a=1; b=2',
      none: null,
      has: [true, false],
      same: true,
      copied: 'a, b',
    });
  } finally {
    server.close();
  }
});

test('it is a Request: its body read, cloned, or the request made again of it', async () => {
  const seen: Record<string, (request: Request) => Promise<unknown>> = {
    '/is': async (request) => [request instanceof Request, request.method, request.bodyUsed],
    '/json': async (request) => [await request.json(), request.bodyUsed],
    '/clone': async (request) => {
      const copy = request.clone();

      return [copy.method, copy.headers.get('x-one'), await copy.text(), await request.text()];
    },
    '/again': async (request) => {
      const again = new Request('https://other.example.com/', request);

      return [again.method, again.headers.get('x-one'), await again.text()];
    },
    '/changed': async (request) => {
      request.headers.set('x-one', '2');

      return [request.headers.get('x-one'), request.clone().headers.get('x-one')];
    },
  };
  const server = await listen(async (request) => seen[new URL(request.url).pathname]!(request));
  const ask = async (path: string) =>
    (
      await fetch(`${server.at}${path}`, {
        method: 'POST',
        headers: { 'x-one': '1' },
        body: '{"a":1}',
      })
    ).json();

  try {
    assert.deepEqual(await ask('/is'), [true, 'POST', false]);
    assert.deepEqual(await ask('/json'), [{ a: 1 }, true]);
    assert.deepEqual(await ask('/clone'), ['POST', '1', '{"a":1}', '{"a":1}']);
    assert.deepEqual(await ask('/again'), ['POST', '1', '{"a":1}']);
    assert.deepEqual(await ask('/changed'), ['2', '2']);
  } finally {
    server.close();
  }
});

test('a body the operation took is used; one a hook read first is read by its stream', async () => {
  const notes = new Api({
    name: 'notes',
    contract: defineContract([
      {
        method: 'POST',
        path: '/notes',
        body: z.object({ text: z.string() }),
        response: { 200: z.unknown() },
      },
    ]),
  }).post('/notes', async ({ request, body, response }) =>
    response(200, {
      body,
      used: request.bodyUsed,
      again: await request.text().catch((error: Error) => error.name),
    }),
  );
  const server = await listen(
    defineApp()
      .on('request', ({ request }) => {
        if (request.headers.has('x-peek')) {
          // The web's own body, made before the operation reads it.
          assert.ok(request.body);
        }
      })
      .use(notes),
  );

  try {
    for (const headers of [{}, { 'x-peek': '1' }]) {
      const answer = await fetch(`${server.at}/notes`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', ...headers },
        body: '{"text":"Buy milk"}',
      });

      assert.deepEqual(await answer.json(), {
        body: { text: 'Buy milk' },
        used: true,
        again: 'TypeError',
      });
    }
  } finally {
    server.close();
  }
});

test('its signal aborts as the client leaves, one read only after that too', async () => {
  for (const late of [false, true]) {
    let begun = () => {};
    let left = () => {};
    let aborted: Promise<boolean> | undefined;
    const began = new Promise<void>((resolve) => {
      begun = resolve;
    });
    const gone = new Promise<void>((resolve) => {
      left = resolve;
    });
    const server = await listen((request) => {
      aborted = (async () => {
        const early = late ? undefined : request.signal;

        begun();
        await gone;

        return (early ?? request.signal).aborted;
      })();

      return aborted;
    });
    const call = send(`${server.at}/`);

    call.on('error', () => {});
    call.end();
    await began;
    call.destroy();
    await new Promise((resolve) => setTimeout(resolve, 50));
    left();

    assert.equal(await aborted, true);
    server.close();
  }
});

test('a client that leaves amid its body: the operation never runs, and the server goes on', async () => {
  const runs: string[] = [];
  const reported: string[] = [];
  const notes = new Api({
    name: 'notes',
    contract: defineContract([
      { method: 'POST', path: '/notes', body: z.string(), response: { 204: null } },
    ]),
  }).post('/notes', ({ body, response }) => {
    runs.push(body);

    return response(204);
  });
  const server = await listen(
    defineApp()
      .on('report', ({ report }) => {
        reported.push(report.kind);
      })
      .use(notes),
  );

  try {
    const call = send(`${server.at}/notes`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'content-length': '100' },
    });

    call.on('error', () => {});
    call.write('"half');
    await new Promise((resolve) => setTimeout(resolve, 50));
    call.destroy();
    await new Promise((resolve) => setTimeout(resolve, 50));

    assert.deepEqual(runs, []);
    assert.deepEqual(reported, ['error']);

    const next = await fetch(`${server.at}/notes`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: '"whole"',
    });

    assert.equal(next.status, 204);
    assert.deepEqual(runs, ['whole']);
  } finally {
    server.close();
  }
});

test('what the web makes no request of is a 400, before the app', async () => {
  const server = await listen(async () => assert.fail('the app was asked'));

  try {
    for (const line of ['TRACE / HTTP/1.1', 'GET http://ana:pass@app.example.com/ HTTP/1.1']) {
      const answer = await raw(server.port, [line, 'Host: app.example.com', 'Connection: close']);

      assert.match(answer, /^HTTP\/1\.1 400 /);
    }
  } finally {
    server.close();
  }
});

test('its address is the caller’s host and the path asked for, however the line says it', async () => {
  const server = await listen(async ({ url }) => url);
  const asked = {
    '/a?b=1': '/a?b=1',
    '/': '/',
    '/?b': '/?b',
    '/x/../a': '/a',
    '//evil.example/a': '//evil.example/a',
    '/\\\\evil.example/a': '///evil.example/a',
    '///evil.example/a': '///evil.example/a',
    'http://evil.example/a?b=1': '/a?b=1',
    'http://evil.example//other.example/a': '//other.example/a',
  };

  try {
    for (const [line, path] of Object.entries(asked)) {
      const answer = await raw(server.port, [
        `GET ${line} HTTP/1.1`,
        'Host: app.example.com',
        'Connection: close',
      ]);

      assert.ok(answer.includes(`"http://app.example.com${path}"`), `${line}: ${answer}`);
    }
  } finally {
    server.close();
  }
});
